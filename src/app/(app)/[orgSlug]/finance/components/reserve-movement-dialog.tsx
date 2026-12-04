"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { DateField } from "@/components/form/date-field";
import { NumberField } from "@/components/form/number-field";
import { SelectField } from "@/components/form/select-field";
import { TextField } from "@/components/form/text-field";
import { FieldGroup } from "@/components/ui/field";
import { useAddFinancialReserveMovementMutation } from "@/features/finance/hooks/use-add-financial-reserve-movement-mutation";
import {
  RESERVE_MOVEMENT_KINDS,
  type ReserveMovementInput,
  type ReserveMovementKind,
  reserveMovementSchema,
} from "@/features/finance/schemas";
import type { FinancialReserve } from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";

export type ReserveMovementTarget = {
  reserve: FinancialReserve;
  kind: ReserveMovementKind;
};

const KIND_ACTION_LABELS = {
  deposit: "Guardar",
  withdrawal: "Retirar",
  yield: "Rendimento",
} as const satisfies Record<ReserveMovementKind, string>;

const KIND_OPTIONS = RESERVE_MOVEMENT_KINDS.map((kind) => ({
  value: kind,
  label: KIND_ACTION_LABELS[kind],
}));

const KIND_EFFECTS = {
  deposit: "O valor sai do saldo em conta e entra na reserva.",
  withdrawal: "O valor sai da reserva e volta para o saldo em conta.",
  yield: "Só aumenta a reserva, sem mexer no saldo em conta.",
} as const satisfies Record<ReserveMovementKind, string>;

const SUCCESS_MESSAGES = {
  deposit: "Valor guardado.",
  withdrawal: "Retirada registrada.",
  yield: "Rendimento registrado.",
} as const satisfies Record<ReserveMovementKind, string>;

type ReserveMovementDialogProps = {
  organizationId: OrganizationId;
  target: ReserveMovementTarget | null;
  today: string;
  onClose: () => void;
};

export function ReserveMovementDialog({
  organizationId,
  target,
  today,
  onClose,
}: ReserveMovementDialogProps) {
  const addMovementMutation =
    useAddFinancialReserveMovementMutation(organizationId);
  const form = useForm<ReserveMovementInput>({
    resolver: zodResolver(reserveMovementSchema),
  });
  const kind = useWatch({ control: form.control, name: "kind" });
  const initialKind = target?.kind;

  useEffect(() => {
    if (initialKind) form.reset({ kind: initialKind, movedOn: today });
  }, [initialKind, today, form]);

  const handleSubmit = form.handleSubmit((input) => {
    if (!target) return;
    addMovementMutation.mutate(
      { reserveId: target.reserve.id, input },
      {
        onSuccess: () => {
          toast.success(SUCCESS_MESSAGES[input.kind]);
          onClose();
        },
        onError: (error) => toast.error(error.message),
      },
    );
  });

  return (
    <FormDialog
      isOpen={target !== null}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title={target?.reserve.name ?? "Reserva"}
      description={
        target
          ? `Valor atual: ${formatCurrency(target.reserve.amount)}. ${KIND_EFFECTS[kind ?? target.kind]}`
          : undefined
      }
      submitLabel="Salvar"
      isSubmitting={addMovementMutation.isPending}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <SelectField
          control={form.control}
          name="kind"
          label="Movimentação"
          options={KIND_OPTIONS}
        />
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <NumberField
            control={form.control}
            name="amount"
            label="Valor"
            format="currency"
            placeholder="Ex.: $ 500,00"
          />
          <DateField control={form.control} name="movedOn" label="Data" />
        </div>
        <TextField
          control={form.control}
          name="note"
          label={kind === "withdrawal" ? "Motivo" : "Observação"}
          placeholder={
            kind === "withdrawal"
              ? "Ex.: Conserto da máquina de café"
              : "Ex.: Depósito do mês"
          }
        />
      </FieldGroup>
    </FormDialog>
  );
}
