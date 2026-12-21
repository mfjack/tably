"use server";

import { recordLoyaltyPurchase } from "@/features/loyalty/record-loyalty-purchase";
import type { OrganizationId } from "@/features/organizations/types";
import {
  hasAnyModuleAccess,
  hasModuleAccess,
  MODULE_ACCESS_DENIED_MESSAGE,
} from "@/features/team/module-access";
import {
  type ActionResult,
  actionFailure,
  actionSuccess,
  databaseFailure,
} from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { getOrderErrorMessage } from "./messages";
import { toOrderAdjustmentsPayload } from "./order-adjustments";
import { toOrderPaymentsPayload } from "./order-payments";
import {
  type OrderRequestInput,
  orderCustomerSchema,
  orderRequestSchema,
  type PlaceOrderInput,
  placeOrderSchema,
} from "./schemas";
import type { OrderId, PlacedOrder } from "./types";

export async function placeOrder(
  organizationId: OrganizationId,
  input: PlaceOrderInput,
  request?: OrderRequestInput,
): Promise<ActionResult<PlacedOrder>> {
  if (!(await hasModuleAccess(organizationId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const parsedInput = placeOrderSchema.safeParse(input);
  const parsedRequest = orderRequestSchema.optional().safeParse(request);
  if (!parsedInput.success || !parsedRequest.success) {
    return actionFailure("Confira o pedido e tente novamente.");
  }

  const {
    items,
    note,
    payments,
    adjustments,
    customer,
    sendToKitchen,
    queueNumber,
  } = parsedInput.data;
  const supabase = await createClient();
  if (!payments) {
    const { data: organization } = await supabase
      .from("organizations")
      .select("is_order_tabs_enabled")
      .eq("id", organizationId)
      .maybeSingle();
    if (!organization?.is_order_tabs_enabled) {
      return actionFailure(
        "As comandas estão desligadas. Receba o pagamento para registrar o pedido.",
      );
    }
  }
  const { data, error } = await supabase
    .rpc("place_order", {
      p_organization_id: organizationId,
      p_items: items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
        note: item.note,
        addon_ids: item.addonIds ?? [],
      })),
      p_note: note || undefined,
      p_payments: payments?.length
        ? toOrderPaymentsPayload(payments)
        : undefined,
      p_customer_name: customer?.customerName,
      p_is_takeaway: customer?.isTakeaway ?? false,
      p_send_to_kitchen: sendToKitchen,
      p_request_id: parsedRequest.data?.requestId,
      p_placed_at: parsedRequest.data?.placedAt,
      p_queue_number: queueNumber,
      ...(payments && adjustments
        ? toOrderAdjustmentsPayload(adjustments)
        : {}),
    })
    .single();

  if (error) {
    return actionFailure(
      getOrderErrorMessage(error, "Não foi possível registrar o pedido."),
    );
  }

  if (payments && adjustments?.loyalty) {
    await recordLoyaltyPurchase(data.order_id as OrderId, adjustments.loyalty);
  }

  const { data: placedOrder } = await supabase
    .from("orders")
    .select("queue_number")
    .eq("id", data.order_id)
    .maybeSingle();

  return actionSuccess({
    id: data.order_id as OrderId,
    number: data.order_number,
    queueNumber: placedOrder?.queue_number ?? null,
    total: data.order_total,
  });
}

export async function reserveOrderQueueNumber(
  organizationId: OrganizationId,
): Promise<ActionResult<number>> {
  if (!(await hasModuleAccess(organizationId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reserve_order_queue_number", {
    p_organization_id: organizationId,
  });
  if (error || data === null) {
    return actionFailure("Não foi possível reservar o número do pedido.");
  }
  return actionSuccess(data);
}

export async function releaseOrderQueueNumber(
  organizationId: OrganizationId,
  queueNumber: number,
): Promise<ActionResult> {
  if (!(await hasModuleAccess(organizationId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("release_order_queue_number", {
    p_organization_id: organizationId,
    p_queue_number: queueNumber,
  });
  if (error)
    return actionFailure("Não foi possível liberar o número do pedido.");
  return actionSuccess();
}

export async function isCustomerNameAvailable(
  organizationId: OrganizationId,
  customerName: string,
): Promise<ActionResult<boolean>> {
  if (!(await hasAnyModuleAccess(organizationId, ["pos", "order_tabs"]))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const parsedName =
    orderCustomerSchema.shape.customerName.safeParse(customerName);
  if (!parsedName.success) return actionFailure("Informe o nome do cliente.");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_customer_name_in_use", {
    p_organization_id: organizationId,
    p_customer_name: parsedName.data,
  });

  if (error)
    return databaseFailure("Não foi possível verificar o nome.", error);

  return actionSuccess(!data);
}
