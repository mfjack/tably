import { onlineManager } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import type { OrganizationId } from "@/features/organizations/types";
import {
  createOrderRequestId,
  type OrderRequestId,
  useOfflineOrderQueue,
} from "@/features/pos/offline-order-queue";
import { isNetworkError } from "@/lib/network-error";
import type { OrderAdjustmentsInput } from "../order-adjustments";
import { buildOrderDetailsTicket } from "../order-details-ticket";
import { getChangeMessage, isCustomerAccountOnly } from "../order-payments";
import {
  type OrderTicketBusiness,
  printOrderTicket,
} from "../print-order-ticket";
import type { OrderPaymentInput } from "../schemas";
import type { OrderDetails, OrderItem } from "../types";
import { useCancelOrderMutation } from "./use-cancel-order-mutation";
import { usePayOrderMutation } from "./use-pay-order-mutation";
import { useRemoveOrderItemMutation } from "./use-remove-order-item-mutation";

const QUEUED_PAYMENT_MESSAGE =
  "Sem internet: o pagamento será enviado quando a conexão voltar.";

export type OpenTabDialogStep = "closed" | "payment" | "cancel" | "table";

type UseOpenTabActionsOptions = {
  organizationId: OrganizationId;
  ticketBusiness: OrderTicketBusiness;
  onTabClosed: () => void;
};

function toRequestId(order: OrderDetails) {
  return order.id as string as OrderRequestId;
}

export function useOpenTabActions({
  organizationId,
  ticketBusiness,
  onTabClosed,
}: UseOpenTabActionsOptions) {
  const [dialogStep, setDialogStep] = useState<OpenTabDialogStep>("closed");
  const removeOrderItemMutation = useRemoveOrderItemMutation(organizationId);
  const payOrderMutation = usePayOrderMutation(organizationId);
  const cancelOrderMutation = useCancelOrderMutation(organizationId);
  const enqueueOrder = useOfflineOrderQueue((state) => state.enqueueOrder);
  const removeQueuedOrder = useOfflineOrderQueue((state) => state.removeOrder);
  const chargeQueuedTab = useOfflineOrderQueue(
    (state) => state.chargeQueuedTab,
  );
  const removingItemId = removeOrderItemMutation.isPending
    ? (removeOrderItemMutation.variables ?? null)
    : null;

  function closeDialog() {
    setDialogStep("closed");
  }

  function finishTab() {
    setDialogStep("closed");
    onTabClosed();
  }

  function removeItem(item: OrderItem) {
    removeOrderItemMutation.mutate(item.id, {
      onError: (error) => toast.error(error.message),
    });
  }

  function printTab(order: OrderDetails) {
    printOrderTicket(buildOrderDetailsTicket(order, ticketBusiness));
  }

  function confirmPayment(
    order: OrderDetails,
    payments: OrderPaymentInput[],
    adjustments: OrderAdjustmentsInput,
    total: number,
  ) {
    function finishPayment(isQueued: boolean) {
      finishTab();
      toast.success(
        isCustomerAccountOnly(payments)
          ? `Comanda de ${order.customerName} lançada na conta.`
          : `Comanda de ${order.customerName} paga.`,
        {
          description: [
            getChangeMessage(payments, total),
            isQueued ? QUEUED_PAYMENT_MESSAGE : undefined,
          ]
            .filter(Boolean)
            .join(" "),
        },
      );
    }

    function queuePayment() {
      enqueueOrder({
        kind: "pay-order",
        requestId: createOrderRequestId(),
        organizationId,
        placedAt: new Date().toISOString(),
        customerName: order.customerName,
        total,
        orderId: order.id,
        payments,
        adjustments,
      });
      finishPayment(true);
    }

    if (order.isPendingSync) {
      chargeQueuedTab(toRequestId(order), payments, adjustments, total);
      finishPayment(true);
      return;
    }

    if (!onlineManager.isOnline()) {
      queuePayment();
      return;
    }

    payOrderMutation.mutate(
      { orderId: order.id, payments, adjustments },
      {
        onSuccess: () => finishPayment(false),
        onError: (error) => {
          if (isNetworkError(error)) {
            queuePayment();
            return;
          }
          toast.error(error.message);
        },
      },
    );
  }

  function confirmCancel(order: OrderDetails) {
    const successMessage = `Comanda de ${order.customerName} cancelada.`;

    if (order.isPendingSync) {
      removeQueuedOrder(toRequestId(order));
      finishTab();
      toast.success(successMessage);
      return;
    }

    cancelOrderMutation.mutate(order.id, {
      onSuccess: () => {
        finishTab();
        toast.success(successMessage);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return {
    dialogStep,
    openDialog: setDialogStep,
    closeDialog,
    removingItemId,
    isPaying: payOrderMutation.isPending,
    isCanceling: cancelOrderMutation.isPending,
    removeItem,
    printTab,
    confirmPayment,
    confirmCancel,
  };
}

export type OpenTabActions = ReturnType<typeof useOpenTabActions>;
