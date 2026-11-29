"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type * as z from "zod";
import { FormDialog } from "@/components/dialog/form-dialog";
import { TextField } from "@/components/form/text-field";
import { FieldGroup } from "@/components/ui/field";
import { useRenameOrderCustomerMutation } from "@/features/orders/hooks/use-rename-order-customer-mutation";
import { orderCustomerSchema } from "@/features/orders/schemas";
import { getTabGuestName } from "@/features/orders/tab-guest-name";
import type { OrderDetails } from "@/features/orders/types";
import type { OrganizationId } from "@/features/organizations/types";

const renameTabSchema = orderCustomerSchema.pick({ customerName: true });

type RenameTabInput = z.input<typeof renameTabSchema>;
type RenameTabOutput = z.output<typeof renameTabSchema>;

type RenameTabDialogProps = {
  organizationId: OrganizationId;
  order: OrderDetails | null;
  isOpen: boolean;
  onClose: () => void;
};

export function RenameTabDialog({
  organizationId,
  order,
  isOpen,
  onClose,
}: RenameTabDialogProps) {
  const renameMutation = useRenameOrderCustomerMutation(organizationId);
  const form = useForm<RenameTabInput, unknown, RenameTabOutput>({
    resolver: zodResolver(renameTabSchema),
  });

  const currentName = order ? (getTabGuestName(order) ?? "") : "";

  useEffect(() => {
    if (isOpen) form.reset({ customerName: currentName });
  }, [isOpen, currentName, form]);

  const handleSubmit = form.handleSubmit(({ customerName }) => {
    if (!order) return;
    renameMutation.mutate(
      { orderId: order.id, customerName },
      {
        onSuccess: () => {
          toast.success(`Comanda renomeada para ${customerName}.`);
          onClose();
        },
        onError: (error) => toast.error(error.message),
      },
    );
  });

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={(isDialogOpen) => !isDialogOpen && onClose()}
      title="Renomear comanda"
      description={
        order?.tableNumber
          ? `A comanda continua na mesa ${order.tableNumber}.`
          : undefined
      }
      submitLabel="Salvar"
      isSubmitting={renameMutation.isPending}
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="customerName"
          label="Nome do cliente"
          placeholder="Ex.: João"
          autoComplete="off"
        />
      </FieldGroup>
    </FormDialog>
  );
}
