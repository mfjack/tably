"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { DateField } from "@/components/form/date-field";
import { NumberField } from "@/components/form/number-field";
import { SelectField } from "@/components/form/select-field";
import { TextField } from "@/components/form/text-field";
import { TextareaField } from "@/components/form/textarea-field";
import { FieldGroup } from "@/components/ui/field";
import { useSaveFinancialReserveMutation } from "@/features/finance/hooks/use-save-financial-reserve-mutation";
import { RESERVE_KIND_LABELS } from "@/features/finance/labels";
import {
  type ReserveInput,
  type ReserveOutput,
  reserveSchema,
} from "@/features/finance/schemas";
import type { FinancialReserve } from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";

export type ReserveFormState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; reserve: FinancialReserve };

const KIND_OPTIONS = Object.entries(RESERVE_KIND_LABELS).map(
  ([value, label]) => ({ value, label }),
);

function toFormValues(reserve: FinancialReserve): ReserveInput {
  return {
    name: reserve.name,
    kind: reserve.kind,
    institution: reserve.institution,
    maturityDate: reserve.maturityDate ?? "",
    notes: reserve.notes ?? "",
  };
}

type ReserveFormDialogProps = {
  organizationId: OrganizationId;
  state: ReserveFormState;
  onClose: () => void;
};

export function ReserveFormDialog({
  organizationId,
  state,
  onClose,
}: ReserveFormDialogProps) {
  const saveMutation = useSaveFinancialReserveMutation(organizationId);
  const form = useForm<ReserveInput, unknown, ReserveOutput>({
    resolver: zodResolver(reserveSchema),
  });
  const editingReserve = state.mode === "edit" ? state.reserve : null;
  const isOpen = state.mode !== "closed";

  useEffect(() => {
    if (!isOpen) return;
    form.reset(editingReserve ? toFormValues(editingReserve) : {});
  }, [isOpen, editingReserve, form]);

  const handleSubmit = form.handleSubmit((input) =>
    saveMutation.mutate(
      { reserveId: editingReserve?.id ?? null, input },
      {
        onSuccess: () => {
          toast.success(
            editingReserve ? "Reserva atualizada." : "Reserva cadastrada.",
          );
          onClose();
        },
        onError: (error) => toast.error(error.message),
      },
    ),
  );

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title={editingReserve ? "Editar reserva" : "Nova reserva"}
      description="Dinheiro guardado fora da conta. Depois de criada, use Guardar e Retirar para movimentar."
      submitLabel="Salvar"
      isSubmitting={saveMutation.isPending}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="name"
          label="Para que é"
          placeholder="Ex.: Reserva de emergência"
        />
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="kind"
            label="Tipo"
            options={KIND_OPTIONS}
          />
          <TextField
            control={form.control}
            name="institution"
            label="Onde está"
            placeholder="Ex.: Nubank"
          />
        </div>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          {!editingReserve && (
            <NumberField
              control={form.control}
              name="initialAmount"
              label="Valor que já está guardado"
              format="currency"
              placeholder="Ex.: $ 3.000,00"
            />
          )}
          <DateField
            control={form.control}
            name="maturityDate"
            label="Pode resgatar a partir de"
          />
        </div>
        <TextareaField
          control={form.control}
          name="notes"
          label="Observação"
          placeholder="Ex.: Resgate cai na conta em 1 dia útil"
        />
      </FieldGroup>
    </FormDialog>
  );
}
