"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, MessageSquareText } from "lucide-react";
import { useEffect } from "react";
import { type DefaultValues, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { DateField } from "@/components/form/date-field";
import { NumberField } from "@/components/form/number-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import {
  getPaymentSubmitLabel,
  isPaymentOutsideBalance,
  useBalanceCheck,
} from "@/features/finance/hooks/use-balance-check";
import { usePayFinancialEntryMutation } from "@/features/finance/hooks/use-pay-financial-entry-mutation";
import { isCreditCardInvoice } from "@/features/finance/labels";
import { type PayEntryInput, payEntrySchema } from "@/features/finance/schemas";
import type { FinancialEntry } from "@/features/finance/types";
import { getUnitSymbol } from "@/features/ingredients/measure-units";
import type { OrganizationId } from "@/features/organizations/types";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { formatCurrency, formatDateKey, formatQuantity } from "@/lib/format";
import { InsufficientBalanceNotice } from "./insufficient-balance-notice";
import { PaymentDetailsFields } from "./payment-details-fields";

export type PayableEntry = Pick<
  FinancialEntry,
  | "id"
  | "kind"
  | "description"
  | "amount"
  | "dueDate"
  | "notes"
  | "supplierName"
  | "purchasedItems"
  | "invoiceClosingDate"
>;

type PayEntryDialogProps = {
  organizationId: OrganizationId;
  entry: PayableEntry | null;
  today: string;
  onClose: () => void;
};

export function PayEntryDialog({
  organizationId,
  entry,
  today,
  onClose,
}: PayEntryDialogProps) {
  const payMutation = usePayFinancialEntryMutation(organizationId);
  const balanceCheck = useBalanceCheck(organizationId, today);
  const form = useForm<PayEntryInput>({
    resolver: zodResolver(payEntrySchema),
  });
  const isExpense = entry?.kind === "expense";
  const [paidAmount, currentBalance, paymentMethod] = useWatch({
    control: form.control,
    name: ["paidAmount", "currentBalance", "paymentMethod"],
  });
  const isShortOnBalance =
    isExpense &&
    !isPaymentOutsideBalance(paymentMethod) &&
    balanceCheck.isShortOnBalance(paidAmount);

  useEffect(() => {
    if (!entry) return;
    const defaultValues: DefaultValues<PayEntryInput> = {
      paidAt: today,
      paidAmount: entry.amount,
    };
    form.reset(defaultValues);
    payMutation.reset();
  }, [entry, today, form, payMutation.reset]);

  const handleSubmit = form.handleSubmit((values) => {
    if (!entry) return;
    function pay() {
      if (!entry) return;
      payMutation.mutate(
        { entryId: entry.id, input: values },
        {
          onSuccess: () => {
            toast.success(
              isExpense ? "Pagamento registrado." : "Recebimento registrado.",
            );
            onClose();
          },
          onError: (error) => toast.error(error.message),
        },
      );
    }
    balanceCheck.settleBalance(
      isShortOnBalance ? values.currentBalance : undefined,
      pay,
    );
  });

  return (
    <FormDialog
      isOpen={entry !== null}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={isExpense ? "Registrar pagamento" : "Registrar recebimento"}
      submitLabel={getPaymentSubmitLabel(
        isShortOnBalance,
        currentBalance !== undefined,
        isExpense ? "Pagar" : "Receber",
      )}
      isSubmitting={payMutation.isPending || balanceCheck.isSavingBalance}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        {entry && (
          <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="font-semibold">{entry.description}</p>
                {entry.supplierName && (
                  <p className="text-muted-foreground text-sm">
                    {entry.supplierName}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <p className="font-semibold text-lg tabular-nums">
                  {formatCurrency(entry.amount)}
                </p>
                <p className="text-muted-foreground text-xs">
                  Vence {formatDateKey(entry.dueDate)}
                </p>
              </div>
            </div>
            {entry.purchasedItems.length > 0 && (
              <ul
                aria-label="Itens comprados"
                className="flex flex-col gap-1.5 border-t pt-3 text-sm"
              >
                {entry.purchasedItems.map((item, index) => (
                  <li
                    key={`${item.name}-${index.toString()}`}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <span className="min-w-0 truncate">
                      {formatQuantity(item.quantity)}
                      {item.unit ? ` ${getUnitSymbol(item.unit)}` : ""} ·{" "}
                      {item.name}
                    </span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {formatCurrency(item.totalCost)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {entry.notes && (
              <div className="flex items-start gap-2 border-t pt-3 text-sm">
                <MessageSquareText
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
                <p className="min-w-0 flex-1 select-text whitespace-pre-line break-words">
                  {entry.notes}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Copiar observação"
                  onClick={() =>
                    entry.notes &&
                    copyToClipboard(entry.notes, "Observação copiada.")
                  }
                >
                  <Copy aria-hidden />
                </Button>
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <DateField
            control={form.control}
            name="paidAt"
            label={isExpense ? "Data do pagamento" : "Data do recebimento"}
          />
          <NumberField
            control={form.control}
            name="paidAmount"
            label={isExpense ? "Valor pago" : "Valor recebido"}
            isDescriptionCompact
            format="currency"
          />
        </div>
        {entry && isExpense && (
          <PaymentDetailsFields
            organizationId={organizationId}
            control={form.control}
            paymentMethodName="paymentMethod"
            creditCardIdName="creditCardId"
            cardInstallmentCountName="cardInstallmentCount"
            paymentMethod={paymentMethod}
            isCreditCardAllowed={!isCreditCardInvoice(entry)}
          />
        )}
        {isShortOnBalance && (
          <InsufficientBalanceNotice
            control={form.control}
            name="currentBalance"
          />
        )}
      </FieldGroup>
    </FormDialog>
  );
}
