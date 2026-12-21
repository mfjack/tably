import { onlineManager } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  type CategoryOrder,
  sortByCategoryOrder,
} from "@/features/categories/category-order";
import type { OrderSummaryData } from "@/features/orders/components/order-summary";
import { useAddOrderItemsMutation } from "@/features/orders/hooks/use-add-order-items-mutation";
import { usePlaceOrderMutation } from "@/features/orders/hooks/use-place-order-mutation";
import { useReleaseOrderQueueNumberMutation } from "@/features/orders/hooks/use-release-order-queue-number-mutation";
import { useReserveOrderQueueNumberMutation } from "@/features/orders/hooks/use-reserve-order-queue-number-mutation";
import type { OrderAdjustmentsInput } from "@/features/orders/order-adjustments";
import {
  getChangeMessage,
  isCustomerAccountOnly,
} from "@/features/orders/order-payments";
import {
  type GroupedOrderTicketEntry,
  type OrderTicketBusiness,
  printGroupedOrderTicket,
  printOrderTicket,
} from "@/features/orders/print-order-ticket";
import type {
  OrderCustomerInput,
  OrderPaymentConfirmation,
  OrderPaymentInput,
  PlaceOrderInput,
} from "@/features/orders/schemas";
import type { OrderTabTarget } from "@/features/orders/types";
import type { OrganizationId } from "@/features/organizations/types";
import type { Cart, CartTabId } from "@/features/pos/cart-store";
import {
  createOrderRequestId,
  type OrderRequestId,
  type QueuedOrderPreviewItem,
  useOfflineOrderQueue,
} from "@/features/pos/offline-order-queue";
import { isNetworkError } from "@/lib/network-error";
import {
  type CartLine,
  getCartLineAddonNames,
  toOrderItemInput,
} from "./use-pos-catalog";

function toPreviewItems(
  cartLines: readonly CartLine[],
): QueuedOrderPreviewItem[] {
  return cartLines.map((cartLine) => ({
    productName: cartLine.product.name,
    quantity: cartLine.quantity,
    unitPrice: cartLine.unitPrice,
    addonNames: getCartLineAddonNames(cartLine),
    note: cartLine.note || null,
    total: cartLine.total,
  }));
}

export type TabOrderGroup = {
  cartTabIds: readonly CartTabId[];
  customerName: string;
  isTakeaway: boolean;
  isTakeawayCharged: boolean;
  takeawayFee: number;
  cartLines: readonly CartLine[];
};

export type GroupPlacementResult =
  | { status: "placed"; isQueued: boolean }
  | { status: "failed"; message: string };

const GROUP_ORDER_ERROR_MESSAGE = "Não foi possível abrir a comanda.";

export type CheckoutStep =
  | { step: "idle" }
  | { step: "customer" }
  | {
      step: "kitchen-payment";
      customer: OrderCustomerInput;
      queueNumber: number | null;
    }
  | { step: "quick-payment" }
  | { step: "tab-name" };

type UsePosCheckoutOptions = {
  organizationId: OrganizationId;
  ticketBusiness: OrderTicketBusiness;
  takeawayFee: number;
  cart: Cart;
  cartLines: readonly CartLine[];
  tabTarget: OrderTabTarget | null;
  cartTabId: CartTabId | null;
  categoryOrder: CategoryOrder;
  isKitchenEnabled: boolean;
  onOrderPlaced: (cartTabId: CartTabId | null) => void;
  onItemsAddedToTab: (cartTabId: CartTabId | null) => void;
  onItemsAddFailed: (cart: Cart) => void;
};

type OrderPlacement = {
  total: number;
  isQueued: boolean;
  cartTabId: CartTabId | null;
  queueNumber?: number | null;
};

type OrderSubmission = {
  input: PlaceOrderInput;
  customerName: string | null;
  localTotal: number;
  onPlaced: (placement: OrderPlacement) => void;
};

const QUEUED_ORDER_MESSAGE =
  "Sem internet: a venda será enviada quando a conexão voltar.";

function buildToastDescription(
  placement: OrderPlacement,
  changeMessage?: string,
) {
  const messages = [
    changeMessage,
    placement.isQueued ? QUEUED_ORDER_MESSAGE : undefined,
  ].filter(Boolean);
  return messages.length > 0 ? messages.join(" ") : undefined;
}

export function usePosCheckout({
  organizationId,
  ticketBusiness,
  takeawayFee,
  cart,
  cartLines,
  tabTarget,
  cartTabId,
  categoryOrder,
  isKitchenEnabled,
  onOrderPlaced,
  onItemsAddedToTab,
  onItemsAddFailed,
}: UsePosCheckoutOptions) {
  const placeOrderMutation = usePlaceOrderMutation(organizationId);
  const addOrderItemsMutation = useAddOrderItemsMutation(organizationId);
  const reserveQueueNumberMutation =
    useReserveOrderQueueNumberMutation(organizationId);
  const releaseQueueNumberMutation =
    useReleaseOrderQueueNumberMutation(organizationId);
  const enqueueOrder = useOfflineOrderQueue((state) => state.enqueueOrder);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>({
    step: "idle",
  });

  const subtotal = cartLines.reduce(
    (total, cartLine) => total + cartLine.total,
    0,
  );
  const appliedTakeawayFee =
    checkoutStep.step === "kitchen-payment" && checkoutStep.customer.isTakeaway
      ? takeawayFee
      : 0;
  const orderTotal = subtotal + appliedTakeawayFee;

  const paymentSummary: OrderSummaryData = {
    customerName:
      checkoutStep.step === "kitchen-payment"
        ? checkoutStep.customer.customerName
        : undefined,
    lines: cartLines.map((cartLine) => ({
      productId: cartLine.product.id,
      productName: cartLine.product.name,
      addonNames: getCartLineAddonNames(cartLine),
      quantity: cartLine.quantity,
      unitPrice: cartLine.unitPrice,
      rewardPrice: cartLine.product.price,
      total: cartLine.total,
    })),
    takeawayFee: appliedTakeawayFee,
    isTakeaway:
      checkoutStep.step === "kitchen-payment" &&
      checkoutStep.customer.isTakeaway,
    total: orderTotal,
  };

  const isOpeningTab =
    placeOrderMutation.isPending &&
    placeOrderMutation.variables?.input.sendToKitchen === true &&
    !placeOrderMutation.variables.input.payments;

  function buildOrderItems() {
    return cartLines.map(toOrderItemInput);
  }

  function finishCheckout(placement: OrderPlacement) {
    onOrderPlaced(placement.cartTabId);
    setCheckoutStep({ step: "idle" });
  }

  function buildTicketItems() {
    return sortByCategoryOrder(
      cartLines,
      (cartLine) => cartLine.product.categoryId,
      categoryOrder,
    ).map((cartLine) => ({
      name: cartLine.product.name,
      addonNames: getCartLineAddonNames(cartLine),
      quantity: cartLine.quantity,
      total: cartLine.total,
      note: cartLine.note || undefined,
    }));
  }

  function submitOrder({
    input,
    customerName,
    localTotal,
    onPlaced,
  }: OrderSubmission) {
    const requestId = createOrderRequestId();
    const submittedTabId = cartTabId;

    function queueOrder() {
      enqueueOrder({
        kind: "place-order",
        requestId,
        organizationId,
        placedAt: new Date().toISOString(),
        customerName,
        total: localTotal,
        input,
        previewItems: toPreviewItems(cartLines),
      });
      onPlaced({
        total: localTotal,
        isQueued: true,
        cartTabId: submittedTabId,
      });
    }

    if (!onlineManager.isOnline()) {
      queueOrder();
      return;
    }

    placeOrderMutation.mutate(
      { input, request: { requestId } },
      {
        onSuccess: (placedOrder) =>
          onPlaced({
            total: placedOrder.total,
            isQueued: false,
            cartTabId: submittedTabId,
            queueNumber: placedOrder.queueNumber,
          }),
        onError: (error) => {
          if (isNetworkError(error)) {
            queueOrder();
            return;
          }
          toast.error(error.message);
        },
      },
    );
  }

  function addToTab(shouldPrint = true) {
    if (!tabTarget) return;

    const ticketItems = buildTicketItems();
    const ticketNote = cart.note.trim() || undefined;
    const items = buildOrderItems();
    const requestId = createOrderRequestId();
    const submittedTabId = cartTabId;
    const { queuedOrders, syncedOrderIds, appendQueuedTabItems } =
      useOfflineOrderQueue.getState();
    const pendingTabRequestId = tabTarget.orderId as string as OrderRequestId;
    const tabOrderId = syncedOrderIds[pendingTabRequestId] ?? tabTarget.orderId;
    const isLeavingTab = !shouldPrint;
    const submittedCart = cart;
    if (isLeavingTab) onItemsAddedToTab(submittedTabId);

    function finishAddingToTab(placement: OrderPlacement) {
      if (!tabTarget) return;
      onItemsAddedToTab(placement.cartTabId);
      toast.success(
        `Produtos adicionados à comanda de ${tabTarget.customerName}.`,
        { description: buildToastDescription(placement) },
      );
      if (!shouldPrint) return;
      printOrderTicket({
        business: ticketBusiness,
        queueNumber: tabTarget.queueNumber,
        customerName: tabTarget.customerName,
        items: ticketItems,
        subtotal,
        takeawayFee: 0,
        total: subtotal,
        note: ticketNote,
        createdAt: new Date(),
      });
    }

    function queueTabItems() {
      if (!tabTarget) return;
      enqueueOrder({
        kind: "add-items",
        requestId,
        organizationId,
        placedAt: new Date().toISOString(),
        customerName: tabTarget.customerName,
        total: subtotal,
        orderId: tabOrderId,
        items,
        note: cart.note,
      });
      finishAddingToTab({
        total: subtotal,
        isQueued: true,
        cartTabId: submittedTabId,
      });
    }

    const isPendingTab = queuedOrders.some(
      (queuedOrder) =>
        queuedOrder.kind === "place-order" &&
        queuedOrder.requestId === pendingTabRequestId,
    );

    if (isPendingTab) {
      appendQueuedTabItems(
        pendingTabRequestId,
        items,
        toPreviewItems(cartLines),
        subtotal,
        cart.note,
      );
      finishAddingToTab({
        total: subtotal,
        isQueued: true,
        cartTabId: submittedTabId,
      });
      return;
    }

    if (!onlineManager.isOnline()) {
      queueTabItems();
      return;
    }

    addOrderItemsMutation.mutate(
      {
        orderId: tabOrderId,
        items,
        note: cart.note,
        request: { requestId },
      },
      {
        onSuccess: () =>
          finishAddingToTab({
            total: subtotal,
            isQueued: false,
            cartTabId: submittedTabId,
          }),
        onError: (error) => {
          if (isNetworkError(error)) {
            queueTabItems();
            return;
          }
          if (isLeavingTab) onItemsAddFailed(submittedCart);
          toast.error(error.message);
        },
      },
    );
  }

  function sendToKitchen(
    customer: OrderCustomerInput,
    queueNumber: number | null,
    payment: OrderPaymentConfirmation | undefined,
  ) {
    const ticketTakeawayFee = customer.isTakeaway ? takeawayFee : 0;
    const payments = payment?.payments;

    submitOrder({
      input: {
        items: buildOrderItems(),
        note: cart.note,
        customer,
        payments,
        adjustments: payment?.adjustments,
        sendToKitchen: true,
        queueNumber: queueNumber ?? undefined,
      },
      customerName: customer.customerName,
      localTotal: payment?.total ?? subtotal + ticketTakeawayFee,
      onPlaced: (placement) => {
        finishCheckout(placement);
        toast.success(
          payments
            ? isKitchenEnabled
              ? `Pedido de ${customer.customerName} pago e enviado para a cozinha.`
              : `Pedido de ${customer.customerName} pago.`
            : `Comanda de ${customer.customerName} aberta.`,
          {
            description: buildToastDescription(
              placement,
              getChangeMessage(payments, placement.total),
            ),
          },
        );
      },
    });
  }

  function printKitchenOrderTicket(
    customer: OrderCustomerInput,
    queueNumber: number | null,
  ) {
    const ticketTakeawayFee = customer.isTakeaway ? takeawayFee : 0;
    printOrderTicket({
      business: ticketBusiness,
      queueNumber,
      customerName: customer.customerName,
      isTakeaway: customer.isTakeaway,
      items: buildTicketItems(),
      subtotal,
      takeawayFee: ticketTakeawayFee,
      total: subtotal + ticketTakeawayFee,
      note: cart.note.trim() || undefined,
      createdAt: new Date(),
    });
  }

  async function confirmCustomer(customer: OrderCustomerInput) {
    const queueNumber = await reserveQueueNumberMutation.mutateAsync();
    printKitchenOrderTicket(customer, queueNumber);
    setCheckoutStep({ step: "kitchen-payment", customer, queueNumber });
  }

  function confirmQuickPayment({
    payments,
    adjustments,
    total,
  }: OrderPaymentConfirmation) {
    submitOrder({
      input: {
        items: buildOrderItems(),
        note: cart.note,
        payments,
        adjustments,
        sendToKitchen: false,
      },
      customerName: null,
      localTotal: total,
      onPlaced: (placement) => {
        finishCheckout(placement);
        toast.success(
          isCustomerAccountOnly(payments)
            ? "Venda lançada na conta do cliente."
            : "Pagamento registrado.",
          {
            description: buildToastDescription(
              placement,
              getChangeMessage(payments, placement.total),
            ),
          },
        );
      },
    });
  }

  function confirmPayment(
    payments: OrderPaymentInput[],
    adjustments: OrderAdjustmentsInput,
    total: number,
  ) {
    const payment = { payments, adjustments, total };
    if (checkoutStep.step === "kitchen-payment") {
      sendToKitchen(checkoutStep.customer, checkoutStep.queueNumber, payment);
      return;
    }
    confirmQuickPayment(payment);
  }

  function createTab(customerName: string) {
    submitOrder({
      input: {
        items: buildOrderItems(),
        note: cart.note,
        customer: { customerName, isTakeaway: false },
        sendToKitchen: false,
      },
      customerName,
      localTotal: subtotal,
      onPlaced: (placement) => {
        finishCheckout(placement);
        toast.success(`Comanda de ${customerName} criada.`, {
          description: buildToastDescription(placement),
        });
      },
    });
  }

  async function placeGroupOrder(
    group: TabOrderGroup,
    payment: OrderPaymentConfirmation | undefined,
    sendToKitchen: boolean,
  ): Promise<GroupPlacementResult> {
    const requestId = createOrderRequestId();
    const localTotal =
      payment?.total ??
      group.cartLines.reduce((total, cartLine) => total + cartLine.total, 0) +
        group.takeawayFee;
    const input: PlaceOrderInput = {
      items: group.cartLines.map(toOrderItemInput),
      customer: {
        customerName: group.customerName,
        isTakeaway: group.isTakeawayCharged,
      },
      payments: payment?.payments,
      adjustments: payment?.adjustments,
      sendToKitchen,
    };

    function queueGroupOrder(): GroupPlacementResult {
      enqueueOrder({
        kind: "place-order",
        requestId,
        organizationId,
        placedAt: new Date().toISOString(),
        customerName: group.customerName,
        total: localTotal,
        input,
        previewItems: toPreviewItems(group.cartLines),
      });
      return { status: "placed", isQueued: true };
    }

    if (!onlineManager.isOnline()) return queueGroupOrder();

    try {
      await placeOrderMutation.mutateAsync({ input, request: { requestId } });
      return { status: "placed", isQueued: false };
    } catch (error) {
      if (isNetworkError(error)) return queueGroupOrder();
      return {
        status: "failed",
        message:
          error instanceof Error ? error.message : GROUP_ORDER_ERROR_MESSAGE,
      };
    }
  }

  function printGroupedOrders(entries: readonly GroupedOrderTicketEntry[]) {
    if (entries.length === 0) return;
    printGroupedOrderTicket({
      business: ticketBusiness,
      entries,
      createdAt: new Date(),
    });
  }

  function cancelCheckout() {
    if (checkoutStep.step === "kitchen-payment" && checkoutStep.queueNumber) {
      releaseQueueNumberMutation.mutate(checkoutStep.queueNumber);
    }
    setCheckoutStep({ step: "idle" });
  }

  function openKitchenTab() {
    if (checkoutStep.step !== "kitchen-payment") return;
    sendToKitchen(checkoutStep.customer, checkoutStep.queueNumber, undefined);
  }

  return {
    checkoutStep,
    paymentSummary,
    isPlacingOrder: placeOrderMutation.isPending,
    isOpeningTab,
    isAddingToTab: addOrderItemsMutation.isPending,
    placeGroupOrder,
    printGroupedOrders,
    addToTab,
    startKitchenCheckout: () => setCheckoutStep({ step: "customer" }),
    startQuickPayment: () => setCheckoutStep({ step: "quick-payment" }),
    startTabCreation: () => setCheckoutStep({ step: "tab-name" }),
    createTab,
    confirmCustomer,
    confirmPayment,
    openKitchenTab,
    cancelCheckout,
  };
}
