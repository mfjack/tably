"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, ArchiveRestore, Pencil } from "lucide-react";
import { useState } from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { toast } from "sonner";
import { DetailsDialog } from "@/components/dialog/details-dialog";
import { DIALOG_ACTION_BUTTON_CLASS_NAME } from "@/components/dialog/dialog-styles";
import { NumberField } from "@/components/form/number-field";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCreditCardsQuery } from "@/features/finance/hooks/use-credit-cards-query";
import { useSaveCreditCardMutation } from "@/features/finance/hooks/use-save-credit-card-mutation";
import { useSetCreditCardArchivedMutation } from "@/features/finance/hooks/use-set-credit-card-archived-mutation";
import {
  type CreditCardInput,
  type CreditCardOutput,
  creditCardSchema,
} from "@/features/finance/schemas";
import type { CreditCard } from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { cn } from "@/lib/utils";

const EMPTY_VALUES: DefaultValues<CreditCardInput> = {
  name: "",
  closingDay: undefined,
  dueDay: undefined,
};

type CreditCardsDialogProps = {
  organizationId: OrganizationId;
  isOpen: boolean;
  onClose: () => void;
};

function describeCreditCard(card: CreditCard) {
  return `Fecha dia ${card.closingDay} · vence dia ${card.dueDay}`;
}

export function CreditCardsDialog({
  organizationId,
  isOpen,
  onClose,
}: CreditCardsDialogProps) {
  const creditCardsQuery = useCreditCardsQuery(organizationId, isOpen);
  const saveMutation = useSaveCreditCardMutation(organizationId);
  const archiveMutation = useSetCreditCardArchivedMutation(organizationId);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
  const form = useForm<CreditCardInput, unknown, CreditCardOutput>({
    resolver: zodResolver(creditCardSchema),
    defaultValues: EMPTY_VALUES,
  });

  function resetForm() {
    setEditingCard(null);
    form.reset(EMPTY_VALUES);
  }

  function startEditing(card: CreditCard) {
    setEditingCard(card);
    form.reset({
      name: card.name,
      closingDay: card.closingDay,
      dueDay: card.dueDay,
    });
  }

  function toggleArchived(card: CreditCard) {
    archiveMutation.mutate(
      { creditCardId: card.id, isArchived: !card.isArchived },
      {
        onSuccess: () =>
          toast.success(
            card.isArchived
              ? `${card.name} voltou a aparecer nos pagamentos.`
              : `${card.name} arquivado.`,
          ),
        onError: (error) => toast.error(error.message),
      },
    );
  }

  const handleSubmit = form.handleSubmit((values) =>
    saveMutation.mutate(
      { creditCardId: editingCard?.id ?? null, input: values },
      {
        onSuccess: () => {
          toast.success(editingCard ? "Cartão atualizado." : "Cartão criado.");
          resetForm();
        },
        onError: (error) => toast.error(error.message),
      },
    ),
  );

  const creditCards = creditCardsQuery.data ?? [];

  return (
    <DetailsDialog
      isOpen={isOpen}
      onOpenChange={(isDialogOpen) => {
        if (isDialogOpen) return;
        resetForm();
        onClose();
      }}
      title="Cartões de crédito"
      size="medium"
      footer={
        <DialogClose
          render={
            <Button
              variant="outline"
              className={`${DIALOG_ACTION_BUTTON_CLASS_NAME} col-span-2`}
            />
          }
        >
          Fechar
        </DialogClose>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="text-muted-foreground text-sm">
          As compras no crédito entram na fatura do cartão e só saem do saldo
          quando a fatura for paga.
        </p>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-3 rounded-xl border p-4"
        >
          <TextField
            control={form.control}
            name="name"
            label="Nome do cartão"
            placeholder="Ex.: Nubank"
            autoComplete="off"
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              control={form.control}
              name="closingDay"
              label="Dia do fechamento"
              format="integer"
              placeholder="Ex.: 25"
            />
            <NumberField
              control={form.control}
              name="dueDay"
              label="Dia do vencimento"
              format="integer"
              placeholder="Ex.: 5"
            />
          </div>
          <div className="flex justify-end gap-2">
            {editingCard && (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancelar
              </Button>
            )}
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending && <Spinner aria-hidden />}
              {editingCard ? "Salvar cartão" : "Adicionar cartão"}
            </Button>
          </div>
        </form>

        {creditCards.length > 0 && (
          <ul className="flex flex-col divide-y rounded-xl border">
            {creditCards.map((card) => (
              <li key={card.id} className="flex items-center gap-2 px-3 py-2">
                <div
                  className={cn(
                    "flex min-w-0 flex-1 flex-col",
                    card.isArchived && "opacity-60",
                  )}
                >
                  <span className="truncate font-medium text-sm">
                    {card.name}
                    {card.isArchived ? " (arquivado)" : ""}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {describeCreditCard(card)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Editar ${card.name}`}
                  onClick={() => startEditing(card)}
                >
                  <Pencil aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={
                    card.isArchived
                      ? `Desarquivar ${card.name}`
                      : `Arquivar ${card.name}`
                  }
                  disabled={archiveMutation.isPending}
                  onClick={() => toggleArchived(card)}
                >
                  {card.isArchived ? (
                    <ArchiveRestore aria-hidden />
                  ) : (
                    <Archive aria-hidden />
                  )}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-muted-foreground text-xs">
          Compras feitas a partir do dia do fechamento entram na fatura
          seguinte. Ao mudar os dias, só as compras novas seguem as datas novas.
        </p>
      </div>
    </DetailsDialog>
  );
}
