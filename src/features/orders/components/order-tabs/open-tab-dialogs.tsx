"use client";

import {
  ConfirmDialog,
  IRREVERSIBLE_ACTION_MESSAGE,
} from "@/components/dialog/confirm-dialog";
import type {
  OrganizationCheckoutSettings,
  OrganizationId,
} from "@/features/organizations/types";
import type { OpenTabActions } from "../../hooks/use-open-tab-actions";
import type { OrderDetails } from "../../types";
import { PaymentDialog } from "../payment-dialog";
import { ChangeTableDialog } from "./change-table-dialog";

type OpenTabDialogsProps = {
  organizationId: OrganizationId;
  order: OrderDetails | null;
  checkoutSettings: OrganizationCheckoutSettings;
  actions: OpenTabActions;
};

export function OpenTabDialogs({
  organizationId,
  order,
  checkoutSettings,
  actions,
}: OpenTabDialogsProps) {
  const hasOrder = order !== null;

  return (
    <>
      <ChangeTableDialog
        organizationId={organizationId}
        order={order}
        isOpen={actions.dialogStep === "table" && hasOrder}
        onClose={actions.closeDialog}
      />
      <PaymentDialog
        organizationId={organizationId}
        isOpen={actions.dialogStep === "payment" && hasOrder}
        title="Pagamento"
        submitLabel="Pagamento recebido"
        summary={{
          customerName: order?.customerName ?? undefined,
          lines:
            order?.items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              rewardPrice: item.basePrice,
              addonNames: item.addonNames,
              total: item.total,
            })) ?? [],
          takeawayFee: order?.takeawayFee ?? 0,
          isTakeaway: order?.isTakeaway ?? false,
          total: order?.total ?? 0,
        }}
        checkoutSettings={checkoutSettings}
        isServiceFeeSuggested
        isSubmitting={actions.isPaying}
        onClose={actions.closeDialog}
        onConfirm={(payments, adjustments, total) =>
          order && actions.confirmPayment(order, payments, adjustments, total)
        }
      />
      <ConfirmDialog
        isOpen={actions.dialogStep === "cancel" && hasOrder}
        onOpenChange={(isOpen) => !isOpen && actions.closeDialog()}
        title="Cancelar comanda?"
        description={`Os produtos da comanda de ${order?.customerName ?? ""} voltam para o estoque. ${IRREVERSIBLE_ACTION_MESSAGE}`}
        confirmLabel="Cancelar comanda"
        isConfirming={actions.isCanceling}
        onConfirm={() => order && actions.confirmCancel(order)}
      />
    </>
  );
}
