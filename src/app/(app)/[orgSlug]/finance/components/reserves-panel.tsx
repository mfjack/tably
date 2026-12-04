"use client";

import { format, parseISO } from "date-fns";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  PiggyBank,
  Plus,
  ReceiptText,
  SquarePen,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  ConfirmDialog,
  IRREVERSIBLE_ACTION_MESSAGE,
} from "@/components/dialog/confirm-dialog";
import { StatCard } from "@/components/stat-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteFinancialReserveMutation } from "@/features/finance/hooks/use-delete-financial-reserve-mutation";
import { useFinancialOverviewQuery } from "@/features/finance/hooks/use-financial-overview-query";
import { useFinancialReservesQuery } from "@/features/finance/hooks/use-financial-reserves-query";
import { RESERVE_KIND_LABELS } from "@/features/finance/labels";
import type {
  FinancialReserve,
  FinancialReserveId,
} from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";
import {
  ReserveFormDialog,
  type ReserveFormState,
} from "./reserve-form-dialog";
import {
  ReserveMovementDialog,
  type ReserveMovementTarget,
} from "./reserve-movement-dialog";
import { ReserveStatementDialog } from "./reserve-statement-dialog";

type ReservesPanelProps = {
  organizationId: OrganizationId;
  monthKey: string;
};

function sumReserves(reserves: readonly FinancialReserve[]) {
  return reserves.reduce((total, reserve) => total + reserve.amount, 0);
}

function describeMaturity(maturityDate: string | null) {
  return maturityDate
    ? `Resgate a partir de ${format(parseISO(maturityDate), "dd/MM/yyyy")}`
    : "Resgate quando quiser";
}

export function ReservesPanel({
  organizationId,
  monthKey,
}: ReservesPanelProps) {
  const reservesQuery = useFinancialReservesQuery(organizationId);
  const overviewQuery = useFinancialOverviewQuery(organizationId, monthKey);
  const deleteMutation = useDeleteFinancialReserveMutation(organizationId);
  const [formState, setFormState] = useState<ReserveFormState>({
    mode: "closed",
  });
  const [reserveToDelete, setReserveToDelete] =
    useState<FinancialReserve | null>(null);
  const [movementTarget, setMovementTarget] =
    useState<ReserveMovementTarget | null>(null);
  const [statementReserveId, setStatementReserveId] =
    useState<FinancialReserveId | null>(null);
  const reserves = reservesQuery.data;
  const statementReserve =
    reserves?.find((reserve) => reserve.id === statementReserveId) ?? null;

  function confirmDelete() {
    if (!reserveToDelete) return;
    deleteMutation.mutate(reserveToDelete.id, {
      onSuccess: () => {
        toast.success("Reserva excluída.");
        setReserveToDelete(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  if (reservesQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{reservesQuery.error.message}</AlertDescription>
      </Alert>
    );
  }

  if (!reserves) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  const reservesTotal = sumReserves(reserves);
  const accountBalance = overviewQuery.data?.reportedBalance;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Disponível em conta"
          value={
            accountBalance === undefined ? "—" : formatCurrency(accountBalance)
          }
          detail="Saldo informado do banco"
        />
        <StatCard
          label="Em reservas"
          value={formatCurrency(reservesTotal)}
          detail={`${reserves.length} ${reserves.length === 1 ? "reserva" : "reservas"}`}
        />
        <StatCard
          label="Total"
          value={
            accountBalance === undefined
              ? "—"
              : formatCurrency(accountBalance + reservesTotal)
          }
          detail="Conta + reservas"
        />
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Reservas e investimentos</h2>
          <Button
            className="h-10"
            onClick={() => setFormState({ mode: "create" })}
          >
            <Plus aria-hidden />
            Nova reserva
          </Button>
        </div>
        {reserves.length === 0 ? (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PiggyBank aria-hidden />
              </EmptyMedia>
              <EmptyTitle>Nenhuma reserva cadastrada</EmptyTitle>
              <EmptyDescription>
                Cadastre o dinheiro guardado em CDB, Tesouro, poupança ou fundos
                para saber onde ele está e para que serve.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {reserves.map((reserve) => (
              <li
                key={reserve.id}
                className="flex flex-col gap-3 rounded-2xl border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="truncate font-semibold">{reserve.name}</h3>
                    <p className="flex flex-wrap items-center gap-1.5 text-muted-foreground text-sm">
                      <Badge variant="secondary">
                        {RESERVE_KIND_LABELS[reserve.kind]}
                      </Badge>
                      {reserve.institution}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Editar ${reserve.name}`}
                      onClick={() => setFormState({ mode: "edit", reserve })}
                    >
                      <SquarePen aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Excluir ${reserve.name}`}
                      onClick={() => setReserveToDelete(reserve)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                </div>
                <p className="font-bold text-xl tabular-nums">
                  {formatCurrency(reserve.amount)}
                </p>
                <div className="flex flex-col gap-1 text-muted-foreground text-xs">
                  <span>{describeMaturity(reserve.maturityDate)}</span>
                  {reserve.notes && <span>{reserve.notes}</span>}
                </div>
                <div className="mt-auto flex gap-2 border-t pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      setMovementTarget({ reserve, kind: "deposit" })
                    }
                  >
                    <ArrowDownToLine aria-hidden />
                    Guardar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={reserve.amount <= 0}
                    onClick={() =>
                      setMovementTarget({ reserve, kind: "withdrawal" })
                    }
                  >
                    <ArrowUpFromLine aria-hidden />
                    Retirar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1"
                    onClick={() => setStatementReserveId(reserve.id)}
                  >
                    <ReceiptText aria-hidden />
                    Extrato
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ReserveFormDialog
        organizationId={organizationId}
        state={formState}
        onClose={() => setFormState({ mode: "closed" })}
      />
      <ReserveMovementDialog
        organizationId={organizationId}
        target={movementTarget}
        today={overviewQuery.data?.today ?? ""}
        onClose={() => setMovementTarget(null)}
      />
      <ReserveStatementDialog
        reserve={statementReserve}
        onClose={() => setStatementReserveId(null)}
      />
      <ConfirmDialog
        isOpen={reserveToDelete !== null}
        onOpenChange={(isOpen) => !isOpen && setReserveToDelete(null)}
        title="Excluir reserva?"
        description={`A reserva ${reserveToDelete?.name ?? ""} e todo o extrato dela saem da lista. ${IRREVERSIBLE_ACTION_MESSAGE}`}
        confirmLabel="Excluir"
        isConfirming={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
