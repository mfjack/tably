"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/dialog/form-dialog";
import { NumberField } from "@/components/form/number-field";
import { FieldGroup } from "@/components/ui/field";
import type { LastClosingCash } from "@/features/cash-register/actions";
import { useLastClosingCashQuery } from "@/features/cash-register/hooks/use-last-closing-cash-query";
import { useOpenCashRegisterMutation } from "@/features/cash-register/hooks/use-open-cash-register-mutation";
import {
  type OpenCashSessionInput,
  openCashSessionSchema,
} from "@/features/cash-register/schemas";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";

function describeOpeningAmount(
  lastClosing: LastClosingCash | null | undefined,
) {
  if (!lastClosing || lastClosing.amount <= 0) {
    return "Deixe vazio se a gaveta começar sem dinheiro.";
  }
  const closedAt = new Date(lastClosing.closedAt);
  return `Deixe vazio para começar com os ${formatCurrency(lastClosing.amount)} que ficaram na gaveta no fechamento de ${format(closedAt, "dd/MM 'às' HH:mm")}.`;
}

type OpenCashRegisterDialogProps = {
  organizationId: OrganizationId;
  isOpen: boolean;
  onClose: () => void;
};

export function OpenCashRegisterDialog({
  organizationId,
  isOpen,
  onClose,
}: OpenCashRegisterDialogProps) {
  const openMutation = useOpenCashRegisterMutation(organizationId);
  const lastClosingQuery = useLastClosingCashQuery(organizationId, isOpen);
  const form = useForm<OpenCashSessionInput>({
    resolver: zodResolver(openCashSessionSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (isOpen) form.reset({});
  }, [isOpen, form]);

  const handleSubmit = form.handleSubmit((values) =>
    openMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Caixa aberto.");
        onClose();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title="Abrir caixa"
      description="Informe quanto tem de troco na gaveta. As vendas só podem ser cobradas com o caixa aberto."
      submitLabel="Abrir caixa"
      isSubmitting={openMutation.isPending}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <NumberField
          control={form.control}
          name="openingAmount"
          label="Troco inicial"
          description={describeOpeningAmount(lastClosingQuery.data)}
          format="currency"
          placeholder="Ex.: $ 100,00"
        />
      </FieldGroup>
    </FormDialog>
  );
}
