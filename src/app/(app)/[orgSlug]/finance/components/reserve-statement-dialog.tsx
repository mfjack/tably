"use client";

import { format, parseISO } from "date-fns";
import { DetailsDialog } from "@/components/dialog/details-dialog";
import { RESERVE_MOVEMENT_KIND_LABELS } from "@/features/finance/labels";
import type {
  FinancialReserve,
  FinancialReserveMovement,
} from "@/features/finance/types";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type ReserveStatementDialogProps = {
  reserve: FinancialReserve | null;
  onClose: () => void;
};

function formatSignedAmount({ kind, amount }: FinancialReserveMovement) {
  return `${kind === "withdrawal" ? "−" : "+"} ${formatCurrency(amount)}`;
}

export function ReserveStatementDialog({
  reserve,
  onClose,
}: ReserveStatementDialogProps) {
  return (
    <DetailsDialog
      isOpen={reserve !== null}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={`Extrato · ${reserve?.name ?? ""}`}
      size="medium"
    >
      <p className="mb-2 text-muted-foreground text-sm">
        Valor atual: {formatCurrency(reserve?.amount ?? 0)}
      </p>
      {reserve && reserve.movements.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-muted-foreground text-sm">
          Nenhuma movimentação ainda.
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {reserve?.movements.map((movement) => (
            <li
              key={movement.id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-medium text-sm">
                  {RESERVE_MOVEMENT_KIND_LABELS[movement.kind]}
                </span>
                {movement.note && (
                  <span className="text-muted-foreground text-sm">
                    {movement.note}
                  </span>
                )}
                <span className="text-muted-foreground text-xs">
                  {format(parseISO(movement.movedOn), "dd/MM/yyyy")}
                  {movement.createdByName
                    ? ` · por ${movement.createdByName}`
                    : ""}
                </span>
              </div>
              <span
                className={cn(
                  "shrink-0 font-semibold text-sm tabular-nums",
                  movement.kind === "withdrawal"
                    ? "text-destructive"
                    : "text-emerald-600 dark:text-emerald-400",
                )}
              >
                {formatSignedAmount(movement)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DetailsDialog>
  );
}
