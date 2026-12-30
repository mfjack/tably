"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { FilePickerField } from "@/components/form/file-picker-field";
import { NumberField } from "@/components/form/number-field";
import { TextField } from "@/components/form/text-field";
import { FieldGroup } from "@/components/ui/field";
import { useAddCashMovementMutation } from "@/features/cash-register/hooks/use-add-cash-movement-mutation";
import { useAddCashWithdrawalAttachmentsMutation } from "@/features/cash-register/hooks/use-add-cash-withdrawal-attachments-mutation";
import {
  CASH_MOVEMENT_SCHEMAS,
  type CashMovementInput,
} from "@/features/cash-register/schemas";
import type { CashMovementKind } from "@/features/cash-register/types";
import { MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES } from "@/features/finance/documents";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";

const MOVEMENT_TEXTS = {
  withdrawal: {
    title: "Retirada",
    description:
      "Dinheiro que sai da gaveta, como pagamento de fornecedor. Entra no Financeiro como despesa paga.",
    noteLabel: "Motivo",
    placeholder: "Ex.: Pagamento do fornecedor de pães",
    success: "Retirada registrada e lançada no Financeiro.",
  },
  supply: {
    title: "Reforço",
    description: "Entrada de dinheiro na gaveta, como mais troco.",
    noteLabel: "Motivo",
    placeholder: "Ex.: Troco extra",
    success: "Reforço registrado.",
  },
} as const satisfies Record<
  CashMovementKind,
  {
    title: string;
    description: string;
    noteLabel: string;
    placeholder: string;
    success: string;
  }
>;

const EMPTY_MOVEMENT_FORM: DefaultValues<CashMovementInput> = { note: "" };

type CashMovementDialogProps = {
  organizationId: OrganizationId;
  kind: CashMovementKind | null;
  cashInDrawer: number | undefined;
  onClose: () => void;
};

export function CashMovementDialog({
  organizationId,
  kind,
  cashInDrawer,
  onClose,
}: CashMovementDialogProps) {
  const movementMutation = useAddCashMovementMutation(organizationId);
  const attachmentsMutation =
    useAddCashWithdrawalAttachmentsMutation(organizationId);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const form = useForm<CashMovementInput>({
    resolver: zodResolver(CASH_MOVEMENT_SCHEMAS[kind ?? "withdrawal"]),
    defaultValues: EMPTY_MOVEMENT_FORM,
  });
  const texts = MOVEMENT_TEXTS[kind ?? "withdrawal"];
  const isWithdrawal = kind === "withdrawal";
  const availableCash = Math.max(cashInDrawer ?? 0, 0);

  useEffect(() => {
    if (!kind) return;
    form.reset(EMPTY_MOVEMENT_FORM);
    setFiles([]);
    setFileError(null);
  }, [kind, form]);

  function handleFilesChange(selectedFiles: File[], error: string | null) {
    setFiles(selectedFiles);
    setFileError(error);
  }

  const handleSubmit = form.handleSubmit((input) => {
    if (!kind) return;
    if (
      isWithdrawal &&
      cashInDrawer !== undefined &&
      input.amount > availableCash
    ) {
      form.setError("amount", {
        message: `Tem só ${formatCurrency(availableCash)} na gaveta.`,
      });
      return;
    }
    movementMutation.mutate(
      { kind, input },
      {
        onSuccess: (entryId) => {
          if (!entryId || files.length === 0) {
            toast.success(texts.success);
            onClose();
            return;
          }
          attachmentsMutation.mutate(
            { entryId, files },
            {
              onSuccess: () => toast.success(texts.success),
              onError: (error) =>
                toast.error(
                  `Retirada registrada, mas o anexo não foi salvo. ${error.message}`,
                ),
              onSettled: onClose,
            },
          );
        },
        onError: (error) => toast.error(error.message),
      },
    );
  });

  return (
    <FormDialog
      isOpen={kind !== null}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title={texts.title}
      description={texts.description}
      submitLabel="Registrar"
      isSubmitting={movementMutation.isPending || attachmentsMutation.isPending}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <NumberField
          control={form.control}
          name="amount"
          label="Valor"
          description={
            isWithdrawal && cashInDrawer !== undefined
              ? `Na gaveta agora: ${formatCurrency(availableCash)}.`
              : undefined
          }
          format="currency"
          placeholder="Ex.: $ 50,00"
        />
        <TextField
          control={form.control}
          name="note"
          label={texts.noteLabel}
          placeholder={texts.placeholder}
          autoComplete="off"
        />
        {isWithdrawal && (
          <FilePickerField
            label="Nota ou comprovante"
            files={files}
            error={fileError}
            maxSizeInMegabytes={MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES}
            isLabelVisible
            isMultiple
            isCompact
            onFilesChange={handleFilesChange}
          />
        )}
      </FieldGroup>
    </FormDialog>
  );
}
