"use client";

import {
  addWeeks,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
} from "date-fns";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { SearchInput } from "@/components/search-input";
import { StatCard } from "@/components/stat-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinancialOverviewQuery } from "@/features/finance/hooks/use-financial-overview-query";
import { isPaidWithCreditCard } from "@/features/finance/labels";
import type {
  EntryTotals,
  FinancialEntry,
  FinancialOverview,
} from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";
import { formatTimeAgo } from "@/lib/format-date";
import { includesSearch, normalizeText } from "@/lib/search";
import { cn } from "@/lib/utils";
import { CreditCardInvoiceDialog } from "./credit-card-invoice-dialog";
import { EntryRow } from "./entry-row";

type FinanceOverviewProps = {
  organizationId: OrganizationId;
  monthKey: string;
  onPay: (entry: FinancialEntry, today: string) => void;
  onEdit: (entry: FinancialEntry) => void;
  onDelete: (entry: FinancialEntry) => void;
  onUpdateBalance: () => void;
};

const WEEK_STARTS_ON_MONDAY = { weekStartsOn: 1 } as const;
const WEEK_DAY_FORMAT = "dd/MM";
const OVERDUE_GROUP_ID = "overdue";

type EntryGroupData = {
  id: string;
  title: string;
  isAlert: boolean;
  entries: FinancialEntry[];
};

function getWeekStartKey(dateKey: string) {
  return format(
    startOfWeek(parseISO(dateKey), WEEK_STARTS_ON_MONDAY),
    "yyyy-MM-dd",
  );
}

function getWeekTitle(weekStartKey: string, today: string) {
  const weekStart = parseISO(weekStartKey);
  const range = `${format(weekStart, WEEK_DAY_FORMAT)} a ${format(endOfWeek(weekStart, WEEK_STARTS_ON_MONDAY), WEEK_DAY_FORMAT)}`;
  const currentWeekStart = parseISO(getWeekStartKey(today));
  if (isSameDay(weekStart, currentWeekStart)) return `Esta semana · ${range}`;
  if (isSameDay(weekStart, addWeeks(currentWeekStart, 1))) {
    return `Próxima semana · ${range}`;
  }
  return `Semana de ${range}`;
}

function describeTotals(totals: EntryTotals, emptyLabel: string) {
  if (totals.count === 0) return emptyLabel;
  return `${totals.count} ${totals.count === 1 ? "conta" : "contas"}`;
}

function groupOpenEntries(
  entries: readonly FinancialEntry[],
  today: string,
): EntryGroupData[] {
  const groups = new Map<string, EntryGroupData>();
  for (const entry of entries) {
    const isOverdue = entry.dueDate < today;
    const id = isOverdue ? OVERDUE_GROUP_ID : getWeekStartKey(entry.dueDate);
    const group = groups.get(id) ?? {
      id,
      title: isOverdue ? "Atrasadas" : getWeekTitle(id, today),
      isAlert: isOverdue,
      entries: [],
    };
    group.entries.push(entry);
    groups.set(id, group);
  }
  return [...groups.values()].sort((first, second) => {
    if (first.isAlert !== second.isAlert) return first.isAlert ? -1 : 1;
    return first.id.localeCompare(second.id);
  });
}

function matchesSearch(entry: FinancialEntry, normalizedSearch: string) {
  return [entry.description, entry.categoryName, entry.supplierName].some(
    (text) => includesSearch(text, normalizedSearch),
  );
}

function sumOpenAmounts(entries: readonly FinancialEntry[]) {
  return entries.reduce((total, entry) => total + entry.amount, 0);
}

function sumPaidAmounts(entries: readonly FinancialEntry[]) {
  return entries
    .filter((entry) => !isPaidWithCreditCard(entry))
    .reduce((total, entry) => total + (entry.paidAmount ?? entry.amount), 0);
}

function describeBalance({
  balanceUpdatedAt,
  reservesTotal,
}: Pick<FinancialOverview, "balanceUpdatedAt" | "reservesTotal">) {
  return [
    balanceUpdatedAt
      ? `Atualizado ${formatTimeAgo(balanceUpdatedAt)}`
      : "Informe o saldo do banco",
    reservesTotal > 0 ? `+ ${formatCurrency(reservesTotal)} em reservas` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function describeSales(pendingSales: number) {
  return pendingSales > 0
    ? `Já sem as taxas · ${formatCurrency(pendingSales)} ainda vão cair`
    : "Já sem as taxas";
}

function describePaidCount(paidCount: number) {
  if (paidCount === 0) return "Nada pago ainda";
  return `${paidCount} ${paidCount === 1 ? "conta paga" : "contas pagas"}`;
}

function getEmptyMessage(monthEntryCount: number, normalizedSearch: string) {
  if (normalizedSearch) return "Nenhuma conta encontrada.";
  return monthEntryCount === 0
    ? "Nenhuma conta com vencimento neste mês."
    : "Tudo pago neste mês.";
}

export function FinanceOverview({
  organizationId,
  monthKey,
  onPay,
  onEdit,
  onDelete,
  onUpdateBalance,
}: FinanceOverviewProps) {
  const [isPaidListOpen, setIsPaidListOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openInvoice, setOpenInvoice] = useState<FinancialEntry | null>(null);
  const overviewQuery = useFinancialOverviewQuery(organizationId, monthKey);
  const overview = overviewQuery.data;

  if (overviewQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{overviewQuery.error.message}</AlertDescription>
      </Alert>
    );
  }

  if (!overview) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  const normalizedSearch = normalizeText(searchTerm);
  const visibleEntries = normalizedSearch
    ? overview.monthEntries.filter((entry) =>
        matchesSearch(entry, normalizedSearch),
      )
    : overview.monthEntries;
  const openEntries = visibleEntries.filter((entry) => !entry.paidAt);
  const paidEntries = visibleEntries.filter((entry) => entry.paidAt);
  const openGroups = groupOpenEntries(openEntries, overview.today);
  const currentMonthKey = overview.today.slice(0, 7);
  const isFutureMonth = monthKey > currentMonthKey;
  const isCurrentMonth = monthKey === currentMonthKey;
  const entryListProps = {
    organizationId,
    today: overview.today,
    onPay,
    onEdit,
    onDelete,
    onOpenInvoice: setOpenInvoice,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Saldo em conta"
          value={formatCurrency(overview.reportedBalance)}
          detail={
            <div className="flex flex-col items-start gap-1">
              <span>{describeBalance(overview)}</span>
              <Button
                variant="link"
                className="h-auto p-0 text-xs"
                onClick={onUpdateBalance}
              >
                Atualizar saldo
              </Button>
            </div>
          }
          isAlert={overview.reportedBalance < 0}
        />
        <StatCard
          label="Vendas no mês"
          value={isFutureMonth ? "—" : formatCurrency(overview.periodSales)}
          detail={
            isFutureMonth
              ? "O mês ainda não começou"
              : describeSales(isCurrentMonth ? overview.pendingSales : 0)
          }
        />
        <StatCard
          label="Pago no mês"
          value={isFutureMonth ? "—" : formatCurrency(overview.periodExpense)}
          detail={
            isFutureMonth
              ? "O mês ainda não começou"
              : describePaidCount(overview.periodPaidCount)
          }
        />
        <StatCard
          label={
            isCurrentMonth
              ? "A pagar atrasado"
              : "Em aberto de meses anteriores"
          }
          value={formatCurrency(overview.overduePayables.amount)}
          detail={describeTotals(overview.overduePayables, "Nada atrasado")}
          isAlert={overview.overduePayables.count > 0}
        />
        <StatCard
          label="A pagar no mês"
          value={formatCurrency(overview.monthPayables.amount)}
          detail={[
            describeTotals(overview.monthPayables, "Tudo pago"),
            overview.monthFixedExpenses.count > 0
              ? `fixas ${formatCurrency(overview.monthFixedExpenses.amount)}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Contas do mês</h2>
          {overview.monthEntries.length > 0 && (
            <SearchInput
              label="Buscar conta, categoria ou fornecedor"
              value={searchTerm}
              onValueChange={setSearchTerm}
              className="sm:max-w-sm"
            />
          )}
        </div>
        {openEntries.length === 0 ? (
          <p className="rounded-2xl border border-dashed px-4 py-8 text-center text-muted-foreground text-sm">
            {getEmptyMessage(overview.monthEntries.length, normalizedSearch)}
          </p>
        ) : (
          openGroups.map((group) => (
            <EntryGroup
              key={group.id}
              title={group.title}
              entries={group.entries}
              isAlert={group.isAlert}
              {...entryListProps}
            />
          ))
        )}
        {paidEntries.length > 0 && (
          <div className="flex flex-col gap-3">
            <Button
              variant="ghost"
              className="self-start text-muted-foreground"
              aria-expanded={isPaidListOpen}
              onClick={() => setIsPaidListOpen((isOpen) => !isOpen)}
            >
              Pagas no mês ({paidEntries.length}) ·{" "}
              {formatCurrency(sumPaidAmounts(paidEntries))}
              <ChevronDown
                aria-hidden
                className={cn(
                  "transition-transform",
                  isPaidListOpen && "rotate-180",
                )}
              />
            </Button>
            {isPaidListOpen && (
              <EntryList entries={paidEntries} {...entryListProps} />
            )}
          </div>
        )}
      </section>
      <CreditCardInvoiceDialog
        organizationId={organizationId}
        invoice={openInvoice}
        onClose={() => setOpenInvoice(null)}
      />
    </div>
  );
}

type EntryListProps = Pick<
  FinanceOverviewProps,
  "organizationId" | "onPay" | "onEdit" | "onDelete"
> & {
  entries: FinancialEntry[];
  today: string;
  onOpenInvoice: (entry: FinancialEntry) => void;
};

type EntryGroupProps = EntryListProps & {
  title: string;
  isAlert: boolean;
};

function EntryGroup({
  title,
  isAlert,
  entries,
  ...listProps
}: EntryGroupProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h3
          className={cn(
            "font-medium text-sm",
            isAlert ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {title} ({entries.length})
        </h3>
        <span
          className={cn(
            "font-semibold text-sm tabular-nums",
            isAlert && "text-destructive",
          )}
        >
          {formatCurrency(sumOpenAmounts(entries))}
        </span>
      </div>
      <EntryList entries={entries} {...listProps} />
    </div>
  );
}

function EntryList({
  organizationId,
  entries,
  today,
  onPay,
  onEdit,
  onDelete,
  onOpenInvoice,
}: EntryListProps) {
  return (
    <ul className="flex flex-col divide-y rounded-2xl border bg-card">
      {entries.map((entry) => (
        <EntryRow
          key={entry.id}
          organizationId={organizationId}
          entry={entry}
          today={today}
          onPay={(entryToPay) => onPay(entryToPay, today)}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpenInvoice={onOpenInvoice}
        />
      ))}
    </ul>
  );
}
