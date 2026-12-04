"use client";

import type { Control, FieldValues, Path } from "react-hook-form";
import { NumberField } from "@/components/form/number-field";
import { Alert, AlertDescription } from "@/components/ui/alert";

type InsufficientBalanceNoticeProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
};

export function InsufficientBalanceNotice<TFieldValues extends FieldValues>({
  control,
  name,
}: InsufficientBalanceNoticeProps<TFieldValues>) {
  return (
    <Alert className="border-destructive/30 bg-destructive/10">
      <AlertDescription>
        O saldo está abaixo do valor a pagar. Atualize o saldo, senão ele ficará
        negativo.
      </AlertDescription>
      <div className="mt-3 flex items-start gap-3">
        <span aria-hidden className="shrink-0 pt-1.5 font-medium text-sm">
          Saldo atual
        </span>
        <div className="w-44">
          <NumberField
            control={control}
            name={name}
            label="Saldo atual"
            isLabelHidden
            size="small"
            format="currency"
            placeholder="Ex.: $ 5.000,00"
          />
        </div>
      </div>
    </Alert>
  );
}
