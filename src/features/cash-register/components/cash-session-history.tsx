"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronRight, Printer } from "lucide-react";
import { useState } from "react";
import { DetailsDialog } from "@/components/dialog/details-dialog";
import { DIALOG_ACTION_BUTTON_CLASS_NAME } from "@/components/dialog/dialog-styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type CashDifference,
  getCashDifference,
} from "@/features/cash-register/cash-difference";
import { CashSessionDetails } from "@/features/cash-register/components/cash-session-details";
import { useCashSessionsQuery } from "@/features/cash-register/hooks/use-cash-sessions-query";
import { printCashClosing } from "@/features/cash-register/print-cash-closing";
import type {
  CashSessionId,
  CashSessionSummary,
} from "@/features/cash-register/types";
import type { OrderTicketBusiness } from "@/features/orders/print-order-ticket";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";
import { capitalize } from "@/lib/format-date";
import { cn } from "@/lib/utils";

const LOADING_ROW_COUNT = 3;

const DIFFERENCE_BADGE_CLASS_NAMES = {
  balanced:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  over: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  short: "border-destructive/30 bg-destructive/10 text-destructive",
} as const satisfies Record<CashDifference["status"], string>;

type CashSessionHistoryProps = {
  organizationId: OrganizationId;
  ticketBusiness: OrderTicketBusiness;
  startDate: string;
  endDate: string;
};

function formatSessionDay(summary: CashSessionSummary) {
  return capitalize(
    format(new Date(summary.openedAt), "EEE, dd/MM", { locale: ptBR }),
  );
}

function formatSessionTime(summary: CashSessionSummary) {
  const openedAt = new Date(summary.openedAt);
  const opened = format(openedAt, "HH:mm");
  if (!summary.closedAt) return `Aberto às ${opened}`;

  const closedAt = new Date(summary.closedAt);
  const isSameDay =
    format(openedAt, "yyyy-MM-dd") === format(closedAt, "yyyy-MM-dd");
  return `${opened} às ${format(closedAt, isSameDay ? "HH:mm" : "dd/MM HH:mm")}`;
}

function describeSessionPeople(summary: CashSessionSummary) {
  return [
    summary.openedByName ? `Aberto por ${summary.openedByName}` : null,
    summary.closedByName ? `fechado por ${summary.closedByName}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function describeDrawer(summary: CashSessionSummary) {
  const expected = `Esperado ${formatCurrency(summary.expectedCash)}`;
  return summary.countedCash === null
    ? expected
    : `${expected} · contado ${formatCurrency(summary.countedCash)}`;
}

function CashSessionStatus({ summary }: { summary: CashSessionSummary }) {
  if (!summary.closedAt) return <Badge>Aberto</Badge>;

  const difference = getCashDifference(summary);
  if (!difference) return <Badge variant="secondary">Sem contagem</Badge>;
  return (
    <Badge
      variant="outline"
      className={cn(
        "tabular-nums",
        DIFFERENCE_BADGE_CLASS_NAMES[difference.status],
      )}
    >
      {difference.status === "balanced"
        ? difference.label
        : `${difference.label} ${formatCurrency(difference.amount)}`}
    </Badge>
  );
}

export function CashSessionHistory({
  organizationId,
  ticketBusiness,
  startDate,
  endDate,
}: CashSessionHistoryProps) {
  const cashSessionsQuery = useCashSessionsQuery(
    organizationId,
    startDate,
    endDate,
  );
  const [selectedSessionId, setSelectedSessionId] =
    useState<CashSessionId | null>(null);
  const sessions = cashSessionsQuery.data ?? [];
  const selectedSession =
    sessions.find((session) => session.id === selectedSessionId) ?? null;

  if (cashSessionsQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{cashSessionsQuery.error.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      {cashSessionsQuery.isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: LOADING_ROW_COUNT }, (_, rowIndex) => (
            <Skeleton
              key={`cash-session-${rowIndex.toString()}`}
              className="h-20 rounded-xl"
            />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-8 text-center text-muted-foreground text-sm">
          Nenhum caixa aberto nesse mês.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sessions.map((session) => (
            <li key={session.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted/50"
                onClick={() => setSelectedSessionId(session.id)}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-baseline gap-x-2 font-medium text-sm tabular-nums">
                    {formatSessionDay(session)}
                    <span className="font-normal text-muted-foreground text-xs">
                      {formatSessionTime(session)}
                    </span>
                  </span>
                  <span className="truncate text-muted-foreground text-xs tabular-nums">
                    {session.orderCount}{" "}
                    {session.orderCount === 1 ? "venda" : "vendas"} ·{" "}
                    {describeDrawer(session)}
                  </span>
                  {describeSessionPeople(session) && (
                    <span className="truncate text-muted-foreground text-xs">
                      {describeSessionPeople(session)}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-semibold text-sm tabular-nums">
                    {formatCurrency(session.receivedTotal)}
                  </span>
                  <CashSessionStatus summary={session} />
                </div>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <DetailsDialog
        isOpen={selectedSession !== null}
        onOpenChange={(isOpen) => !isOpen && setSelectedSessionId(null)}
        title={
          selectedSession
            ? `Caixa · ${formatSessionDay(selectedSession)}`
            : "Caixa"
        }
        footer={
          <>
            <Button
              variant="outline"
              className={cn(
                DIALOG_ACTION_BUTTON_CLASS_NAME,
                !selectedSession?.closedAt && "col-span-2",
              )}
              onClick={() => setSelectedSessionId(null)}
            >
              Fechar
            </Button>
            {selectedSession?.closedAt && (
              <Button
                className={DIALOG_ACTION_BUTTON_CLASS_NAME}
                onClick={() =>
                  printCashClosing(selectedSession, ticketBusiness)
                }
              >
                <Printer aria-hidden />
                Imprimir
              </Button>
            )}
          </>
        }
      >
        {selectedSession && <CashSessionDetails summary={selectedSession} />}
      </DetailsDialog>
    </>
  );
}
