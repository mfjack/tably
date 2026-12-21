"use client";

import { DetailsDialog } from "@/components/dialog/details-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreditCardInvoiceChargesQuery } from "@/features/finance/hooks/use-credit-card-invoice-charges-query";
import type {
  CreditCardCharge,
  FinancialEntry,
} from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency, formatDateKey } from "@/lib/format";

type CreditCardInvoiceDialogProps = {
  organizationId: OrganizationId;
  invoice: FinancialEntry | null;
  onClose: () => void;
};

function describeCharge(charge: CreditCardCharge) {
  return [
    formatDateKey(charge.purchasedOn),
    charge.installmentCount > 1
      ? `parcela ${charge.installmentNumber}/${charge.installmentCount}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function CreditCardInvoiceDialog({
  organizationId,
  invoice,
  onClose,
}: CreditCardInvoiceDialogProps) {
  const chargesQuery = useCreditCardInvoiceChargesQuery(
    organizationId,
    invoice?.id ?? null,
  );
  const charges = chargesQuery.data ?? [];

  return (
    <DetailsDialog
      isOpen={invoice !== null}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={invoice?.description ?? "Fatura"}
      size="medium"
    >
      {invoice && (
        <p className="mb-2 text-muted-foreground text-sm">
          {formatCurrency(invoice.amount)} · fecha{" "}
          {invoice.invoiceClosingDate
            ? formatDateKey(invoice.invoiceClosingDate)
            : "—"}{" "}
          · vence {formatDateKey(invoice.dueDate)}
        </p>
      )}
      {chargesQuery.error ? (
        <Alert variant="destructive">
          <AlertDescription>{chargesQuery.error.message}</AlertDescription>
        </Alert>
      ) : chargesQuery.isPending ? (
        <Skeleton className="h-32 rounded-xl" />
      ) : charges.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-muted-foreground text-sm">
          Nenhuma compra nesta fatura.
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {charges.map((charge) => (
            <li
              key={`${charge.entryId}-${charge.installmentNumber}`}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium text-sm">
                  {charge.description}
                </span>
                <span className="text-muted-foreground text-xs">
                  {describeCharge(charge)}
                </span>
              </div>
              <span className="shrink-0 font-semibold text-sm tabular-nums">
                {formatCurrency(charge.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DetailsDialog>
  );
}
