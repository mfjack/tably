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
import { cn } from "@/lib/utils";

const FIVE_METHOD_COUNT = 5;
const FIRST_ROW_SIZE = 3;

function getGridClassName(methodCount: number): string {
  if (methodCount === FIVE_METHOD_COUNT) return "grid-cols-6";
  return methodCount % FIRST_ROW_SIZE === 0 ? "grid-cols-3" : "grid-cols-2";
}

function getOptionClassName(methodCount: number, index: number) {
  if (methodCount !== FIVE_METHOD_COUNT) return undefined;
  return index < FIRST_ROW_SIZE ? "col-span-2" : "col-span-3";
}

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
            className={cn("gap-2", getGridClassName(methods.length))}
          >
            {methods.map((method, index) => {
              const { label, icon: Icon } = PAYMENT_METHODS[method];
              const optionId = `${fieldId}-${method}`;
              return (
                <FieldLabel
                  key={method}
                  htmlFor={optionId}
                  className={cn(
                    "justify-center rounded-xl transition-colors has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary",
                    getOptionClassName(methods.length, index),
                  )}
                >
                  <Field className="flex-1 items-center justify-center gap-1.5 py-3 text-center *:w-auto">
                    <Icon
                      className="size-6 text-muted-foreground transition-colors group-has-data-checked/field-label:text-primary"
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
