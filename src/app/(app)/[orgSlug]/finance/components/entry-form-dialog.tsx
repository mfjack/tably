"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useMemo, useState } from "react";
import { type DefaultValues, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { DateField } from "@/components/form/date-field";
import { FilePickerField } from "@/components/form/file-picker-field";
import { NumberField } from "@/components/form/number-field";
import { SelectField } from "@/components/form/select-field";
import { SwitchField } from "@/components/form/switch-field";
import { TextField } from "@/components/form/text-field";
import { TextareaField } from "@/components/form/textarea-field";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { InsufficientBalanceNotice } from "@/features/finance/components/insufficient-balance-notice";
import { PaymentDetailsFields } from "@/features/finance/components/payment-details-fields";
import { MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES } from "@/features/finance/documents";
import {
  getPaymentSubmitLabel,
  isPaymentOutsideBalance,
  useBalanceCheck,
} from "@/features/finance/hooks/use-balance-check";
import { useCreateFinancialEntryMutation } from "@/features/finance/hooks/use-create-financial-entry-mutation";
import { usePendingAttachments } from "@/features/finance/hooks/use-pending-attachments";
import { useUpdateFinancialEntryMutation } from "@/features/finance/hooks/use-update-financial-entry-mutation";
import {
  ENTRY_KIND_LABELS,
  RECURRENCE_FREQUENCY_LABELS,
} from "@/features/finance/labels";
import {
  ENTRY_EDIT_SCOPES,
  type EntryEditScope,
  type EntryInput,
  entrySchema,
} from "@/features/finance/schemas";
import type {
  FinancialCategory,
  FinancialEntry,
  FinancialEntryKind,
} from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { useSupplierOptions } from "@/features/suppliers/hooks/use-supplier-options";
import { formatCurrency } from "@/lib/format";
import {
  NONE_SELECT_VALUE,
  toSelectFieldValue,
} from "@/lib/optional-select-value";
import { cn } from "@/lib/utils";

const REPEAT_OPTIONS = [
  { value: "none", label: "Não repete" },
  { value: "installments", label: "Parcelado" },
  { value: "recurring", label: "Repete" },
] as const;

const FREQUENCY_OPTIONS = Object.entries(RECURRENCE_FREQUENCY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export type EntryFormState =
  | { mode: "closed" }
  | { mode: "create"; kind: FinancialEntryKind }
  | { mode: "edit"; entry: FinancialEntry };

type EntryFormDialogProps = {
  organizationId: OrganizationId;
  state: EntryFormState;
  today: string;
  categories: readonly FinancialCategory[];
  onClose: () => void;
};

function getEmptyValues(
  kind: FinancialEntryKind,
  today: string,
): DefaultValues<EntryInput> {
  return {
    kind,
    description: "",
    amount: undefined,
    dueDate: kind === "income" ? today : "",
    categoryId: NONE_SELECT_VALUE,
    supplierId: NONE_SELECT_VALUE,
    notes: "",
    repeat: "none",
    installmentCount: undefined,
    frequency: undefined,
    endDate: "",
    isPaid: kind === "income",
    paidAt: today,
  };
}

function toFormValues(entry: FinancialEntry): DefaultValues<EntryInput> {
  return {
    kind: entry.kind,
    description: entry.description,
    amount: entry.amount,
    dueDate: entry.dueDate,
    categoryId: toSelectFieldValue(entry.categoryId),
    supplierId: toSelectFieldValue(entry.supplierId),
    notes: entry.notes ?? "",
    repeat: "none",
    installmentCount: entry.installmentCount ?? undefined,
    frequency: entry.recurrenceFrequency ?? undefined,
    endDate: entry.recurrenceEndDate ?? "",
    isPaid: false,
    paidAt: "",
  };
}

export function EntryFormDialog({
  organizationId,
  state,
  today,
  categories,
  onClose,
}: EntryFormDialogProps) {
  const isOpen = state.mode !== "closed";
  const kind =
    state.mode === "create"
      ? state.kind
      : state.mode === "edit"
        ? state.entry.kind
        : "expense";
  const editingEntry = state.mode === "edit" ? state.entry : null;
  const scopeId = useId();
  const [scope, setScope] = useState<EntryEditScope>("single");
  const createMutation = useCreateFinancialEntryMutation(organizationId);
  const updateMutation = useUpdateFinancialEntryMutation(organizationId);
  const pendingAttachments = usePendingAttachments(organizationId);
  const { reset: resetAttachments } = pendingAttachments;
  const { supplierOptions, hasSuppliers } = useSupplierOptions(
    organizationId,
    isOpen && kind === "expense",
  );
  const form = useForm<EntryInput>({
    resolver: zodResolver(entrySchema),
    defaultValues: getEmptyValues("expense", today),
  });
  const [
    repeat,
    isPaid,
    amount,
    installmentCount,
    currentBalance,
    paymentMethod,
  ] = useWatch({
    control: form.control,
    name: [
      "repeat",
      "isPaid",
      "amount",
      "installmentCount",
      "currentBalance",
      "paymentMethod",
    ],
  });

  const categoryOptions = useMemo(
    () => [
      { value: NONE_SELECT_VALUE, label: "Sem categoria" },
      ...categories
        .filter(
          (category) =>
            category.kind === kind &&
            (!category.isArchived || category.id === editingEntry?.categoryId),
        )
        .map((category) => ({ value: category.id, label: category.name })),
    ],
    [categories, kind, editingEntry?.categoryId],
  );

  useEffect(() => {
    if (state.mode === "closed") return;
    form.reset(
      state.mode === "edit"
        ? toFormValues(state.entry)
        : getEmptyValues(state.kind, today),
    );
    setScope("single");
    resetAttachments();
    createMutation.reset();
    updateMutation.reset();
  }, [
    state,
    today,
    form,
    resetAttachments,
    createMutation.reset,
    updateMutation.reset,
  ]);

  const balanceCheck = useBalanceCheck(organizationId, today);
  const isShortOnBalance =
    kind === "expense" &&
    !editingEntry &&
    isPaid &&
    !isPaymentOutsideBalance(paymentMethod) &&
    balanceCheck.isShortOnBalance(amount);
  const isSubmitting =
    balanceCheck.isSavingBalance ||
    createMutation.isPending ||
    updateMutation.isPending ||
    pendingAttachments.isUploading;
  const kindLabel = ENTRY_KIND_LABELS[kind].toLowerCase();

  const handleSubmit = form.handleSubmit((values) => {
    const callbacks = {
      onSuccess: () => {
        toast.success(
          editingEntry
            ? "Lançamento atualizado."
            : values.repeat === "installments"
              ? `${values.installmentCount} parcelas criadas.`
              : "Lançamento criado.",
        );
        onClose();
      },
      onError: (error: Error) => toast.error(error.message),
    };
    if (editingEntry) {
      updateMutation.mutate(
        { entryId: editingEntry.id, input: values, scope },
        callbacks,
      );
      return;
    }
    function create() {
      createMutation.mutate(
        kind === "income"
          ? { ...values, repeat: "none", isPaid: true, paidAt: values.dueDate }
          : values,
        {
          onSuccess: (entryId) =>
            pendingAttachments.attachTo(entryId, {
              onDone: callbacks.onSuccess,
              onError: (error) => {
                toast.error(
                  `Lançamento criado, mas os anexos não foram enviados: ${error.message} Anexe pelo menu da conta.`,
                );
                onClose();
              },
            }),
          onError: callbacks.onError,
        },
      );
    }
    balanceCheck.settleBalance(
      isShortOnBalance ? values.currentBalance : undefined,
      create,
    );
  });

  const filePicker = !editingEntry && (
    <FilePickerField
      label={kind === "expense" ? "Boleto, nota ou comprovante" : "Documentos"}
      files={pendingAttachments.files}
      error={pendingAttachments.fileError}
      maxSizeInMegabytes={MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES}
      isLabelVisible
      isMultiple
      isCompact
      onFilesChange={pendingAttachments.selectFiles}
    />
  );

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title={editingEntry ? `Editar ${kindLabel}` : `Nova ${kindLabel}`}
      description={
        kind === "expense"
          ? "Conta a pagar. Fica em aberto até você marcar como paga."
          : "Dinheiro que entrou fora do PDV, como aporte de sócio ou evento. Soma no saldo em conta. As vendas do PDV não precisam ser lançadas aqui."
      }
      submitLabel={getPaymentSubmitLabel(
        isShortOnBalance,
        currentBalance !== undefined,
        editingEntry ? "Salvar" : "Criar",
      )}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      size="large"
    >
      <FieldGroup>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <div className={cn(editingEntry && "sm:col-span-2")}>
            <TextField
              control={form.control}
              name="description"
              label="Descrição"
              placeholder={
                kind === "expense"
                  ? "Ex.: Aluguel da loja"
                  : "Ex.: Aporte do sócio"
              }
              autoComplete="off"
            />
          </div>
          {filePicker}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            control={form.control}
            name="amount"
            label={
              repeat === "installments" ? "Valor de cada parcela" : "Valor"
            }
            format="currency"
            placeholder="Ex.: $ 150,00"
          />
          <DateField
            control={form.control}
            name="dueDate"
            label={
              kind === "income"
                ? "Data do recebimento"
                : repeat === "none" || editingEntry
                  ? "Vencimento"
                  : "Primeiro vencimento"
            }
          />
          <SelectField
            control={form.control}
            name="categoryId"
            label="Categoria"
            options={categoryOptions}
          />
          {kind === "expense" && hasSuppliers && (
            <SelectField
              control={form.control}
              name="supplierId"
              label="Fornecedor"
              options={supplierOptions}
            />
          )}
        </div>

        {!editingEntry && kind === "expense" && (
          <>
            <FieldSeparator />
            <div className="grid items-end gap-5 sm:grid-cols-2">
              <SelectField
                control={form.control}
                name="repeat"
                label="Repetição"
                options={REPEAT_OPTIONS}
              />
              <SwitchField
                control={form.control}
                name="isPaid"
                label="Já foi paga"
                description={
                  repeat === "none"
                    ? undefined
                    : "Marca só o primeiro vencimento."
                }
              />
            </div>
            {(repeat !== "none" || isPaid) && (
              <div className="grid items-start gap-5 sm:grid-cols-2">
                {repeat === "installments" && (
                  <NumberField
                    control={form.control}
                    name="installmentCount"
                    label="Número de parcelas"
                    format="integer"
                    placeholder="Ex.: 10"
                  />
                )}
                {repeat === "recurring" && (
                  <SelectField
                    control={form.control}
                    name="frequency"
                    label="Frequência"
                    options={FREQUENCY_OPTIONS}
                  />
                )}
                {repeat === "recurring" && (
                  <DateField
                    control={form.control}
                    name="endDate"
                    label="Até"
                  />
                )}
                {isPaid && (
                  <DateField
                    control={form.control}
                    name="paidAt"
                    label="Data do pagamento"
                  />
                )}
              </div>
            )}
            {isPaid && (
              <PaymentDetailsFields
                organizationId={organizationId}
                control={form.control}
                paymentMethodName="paymentMethod"
                creditCardIdName="creditCardId"
                cardInstallmentCountName="cardInstallmentCount"
                paymentMethod={paymentMethod}
                isCreditCardAllowed
              />
            )}
            {isShortOnBalance && (
              <InsufficientBalanceNotice
                control={form.control}
                name="currentBalance"
              />
            )}
            {repeat === "installments" && amount && installmentCount ? (
              <p className="text-muted-foreground text-sm">
                Total: {formatCurrency(amount * installmentCount)}
              </p>
            ) : null}
          </>
        )}

        {(editingEntry?.recurrenceId || editingEntry?.installmentGroupId) && (
          <>
            <FieldSeparator />
            {editingEntry.installmentGroupId && (
              <NumberField
                control={form.control}
                name="installmentCount"
                label="Número de parcelas"
                format="integer"
                placeholder="Ex.: 10"
              />
            )}

            <RadioGroup
              value={scope}
              onValueChange={(value) => {
                const nextScope = ENTRY_EDIT_SCOPES.find(
                  (editScope) => editScope === value,
                );
                if (nextScope) setScope(nextScope);
              }}
              className="gap-3 rounded-lg border p-4"
            >
              <p className="font-medium text-sm">
                {editingEntry.recurrenceId
                  ? "Essa conta se repete. Aplicar as mudanças em:"
                  : "Essa conta é parcelada. Aplicar as mudanças em:"}
              </p>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="single" id={`${scopeId}-single`} />
                <Label htmlFor={`${scopeId}-single`}>
                  {editingEntry.recurrenceId
                    ? "Só neste vencimento"
                    : "Só nesta parcela"}
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="following" id={`${scopeId}-following`} />
                <Label htmlFor={`${scopeId}-following`}>
                  {editingEntry.recurrenceId
                    ? "Neste e nos próximos"
                    : "Nesta e nas próximas"}
                </Label>
              </div>
              <p className="text-muted-foreground text-xs">
                {editingEntry.recurrenceId
                  ? "Nos próximos, muda também o dia do vencimento, a frequência e a data de fim."
                  : "Nas próximas, muda também o vencimento, mantendo uma por mês."}
              </p>
            </RadioGroup>

            {editingEntry.recurrenceId && scope === "following" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  control={form.control}
                  name="frequency"
                  label="Frequência"
                  options={FREQUENCY_OPTIONS}
                />
                <DateField control={form.control} name="endDate" label="Até" />
              </div>
            )}
          </>
        )}

        <FieldSeparator />
        <TextareaField
          control={form.control}
          name="notes"
          label="Observações"
          placeholder={
            kind === "expense"
              ? "Ex.: Pagar pelo app do banco"
              : "Ex.: Pix do sócio para capital de giro"
          }
        />
      </FieldGroup>
    </FormDialog>
  );
}
