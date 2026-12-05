"use client";

import { useId } from "react";
import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  PAYMENT_METHOD_VALUES,
  PAYMENT_METHODS,
} from "@/features/orders/payment-methods";
import type { PaymentMethod } from "@/features/orders/types";

type PaymentMethodFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  methods?: readonly PaymentMethod[];
};

export function PaymentMethodField<TFieldValues extends FieldValues>({
  control,
  name,
  methods = PAYMENT_METHOD_VALUES,
}: PaymentMethodFieldProps<TFieldValues>) {
  const fieldId = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend variant="label">Forma de pagamento</FieldLegend>
          <RadioGroup
            value={field.value ?? null}
            onValueChange={field.onChange}
            aria-invalid={fieldState.invalid}
            className="grid-flow-col auto-cols-[minmax(0,7rem)] gap-3"
          >
            {methods.map((method) => {
              const { label, icon: Icon } = PAYMENT_METHODS[method];
              const optionId = `${fieldId}-${method}`;
              return (
                <FieldLabel
                  key={method}
                  htmlFor={optionId}
                  className="aspect-square justify-center rounded-xl transition-colors has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary"
                >
                  <Field className="flex-1 items-center justify-center gap-1.5 px-1 text-center *:w-auto">
                    <Icon
                      className="size-5 text-muted-foreground transition-colors group-has-data-checked/field-label:text-primary"
                      aria-hidden
                    />
                    <FieldTitle className="font-medium text-sm">
                      {label}
                    </FieldTitle>
                    <RadioGroupItem
                      value={method}
                      id={optionId}
                      className="pointer-events-none absolute opacity-0"
                    />
                  </Field>
                </FieldLabel>
              );
            })}
          </RadioGroup>
          {fieldState.error && (
            <FieldError
              errors={[fieldState.error]}
              className="text-[0.8125rem]"
            />
          )}
        </FieldSet>
      )}
    />
  );
}
