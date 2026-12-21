"use client";

import type { Control, FieldValues, Path } from "react-hook-form";
import { NumberField } from "@/components/form/number-field";
import { SelectField } from "@/components/form/select-field";
import { useCreditCardsQuery } from "@/features/finance/hooks/use-credit-cards-query";
import { EXPENSE_PAYMENT_METHOD_LABELS } from "@/features/finance/labels";
import type {
  CreditCard,
  ExpensePaymentMethod,
} from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { Constants } from "@/lib/supabase/database.types";

const EMPTY_CREDIT_CARDS: CreditCard[] = [];

type PaymentDetailsFieldsProps<TFieldValues extends FieldValues> = {
  organizationId: OrganizationId;
  control: Control<TFieldValues>;
  paymentMethodName: Path<TFieldValues>;
  creditCardIdName: Path<TFieldValues>;
  cardInstallmentCountName: Path<TFieldValues>;
  paymentMethod: ExpensePaymentMethod | undefined;
  isCreditCardAllowed: boolean;
};

function getPaymentMethodOptions(isCreditCardAllowed: boolean) {
  return Constants.public.Enums.expense_payment_method
    .filter((method) => isCreditCardAllowed || method !== "credit_card")
    .map((method) => ({
      value: method,
      label: EXPENSE_PAYMENT_METHOD_LABELS[method],
    }));
}

export function PaymentDetailsFields<TFieldValues extends FieldValues>({
  organizationId,
  control,
  paymentMethodName,
  creditCardIdName,
  cardInstallmentCountName,
  paymentMethod,
  isCreditCardAllowed,
}: PaymentDetailsFieldsProps<TFieldValues>) {
  const creditCardsQuery = useCreditCardsQuery(
    organizationId,
    isCreditCardAllowed,
  );
  const activeCreditCards = (
    creditCardsQuery.data ?? EMPTY_CREDIT_CARDS
  ).filter((card) => !card.isArchived);
  const isCreditCard = paymentMethod === "credit_card";

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2">
      <SelectField
        control={control}
        name={paymentMethodName}
        label="Forma de pagamento"
        options={getPaymentMethodOptions(isCreditCardAllowed)}
      />
      {isCreditCard &&
        (activeCreditCards.length > 0 || creditCardsQuery.isPending ? (
          <>
            <SelectField
              control={control}
              name={creditCardIdName}
              label="Cartão"
              placeholder="Qual cartão?"
              options={activeCreditCards.map((card) => ({
                value: card.id,
                label: card.name,
              }))}
            />
            <NumberField
              control={control}
              name={cardInstallmentCountName}
              label="Parcelas no cartão"
              format="integer"
              placeholder="Ex.: 1"
            />
          </>
        ) : (
          <p className="self-center text-muted-foreground text-sm">
            Nenhum cartão cadastrado. Cadastre no menu ⋯ do Financeiro, em
            Cartões.
          </p>
        ))}
    </div>
  );
}
