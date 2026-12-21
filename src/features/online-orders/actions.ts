"use server";

import * as z from "zod";
import { getFullPublicMenu } from "@/features/menu/queries";
import type { OrderId } from "@/features/orders/types";
import type { OrganizationId } from "@/features/organizations/types";
import {
  getAddonNames,
  parseOrderItemAddons,
} from "@/features/product-addons/item-addons";
import type { ProductId } from "@/features/products/types";
import {
  hasModuleAccess,
  hasModuleAccessToRow,
  MODULE_ACCESS_DENIED_MESSAGE,
} from "@/features/team/module-access";
import {
  type ActionResult,
  actionFailure,
  actionSuccess,
  databaseFailure,
} from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { getOnlineOrderErrorMessage } from "./messages";
import {
  type PlaceOnlineOrderInput,
  type PlaceWaiterOrderInput,
  placeOnlineOrderSchema,
  placeWaiterOrderSchema,
} from "./schemas";
import {
  type AcceptedOnlineOrder,
  ONLINE_ORDER_STAGES,
  type OnlineOrderId,
  type OnlineOrderItem,
  type PendingOnlineOrder,
  type PublicOnlineOrder,
} from "./types";

const onlineOrderItemRowSchema = z.object({
  product_id: z.string(),
  name: z.string(),
  quantity: z.number(),
  unit_price: z.number(),
  note: z.string().nullable(),
  addons: z.unknown().optional(),
});

const publicOnlineOrderSchema = z.object({
  menuSlug: z.string(),
  menuTitle: z.string(),
  customerName: z.string(),
  note: z.string().nullable(),
  total: z.number(),
  createdAt: z.string(),
  stage: z.enum(ONLINE_ORDER_STAGES),
  isKitchenEnabled: z.boolean().default(true),
  isPaid: z.boolean().default(false),
  instagram: z.string().nullable().default(null),
  menuNote: z.string().nullable().default(null),
  items: z.array(onlineOrderItemRowSchema),
});

const onlineOrderIdSchema = z.uuid();

function toOnlineOrderItems(items: unknown): OnlineOrderItem[] {
  const parsedItems = z.array(onlineOrderItemRowSchema).safeParse(items);
  if (!parsedItems.success) return [];

  return parsedItems.data.map((item) => ({
    productId: item.product_id as ProductId,
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unit_price,
    note: item.note,
    addonNames: getAddonNames(parseOrderItemAddons(item.addons)),
  }));
}

async function findStockShortage(
  menuSlug: string,
  items: PlaceOnlineOrderInput["items"],
): Promise<string | null> {
  const menu = await getFullPublicMenu(menuSlug);
  if (!menu) return null;

  const requestedQuantities = new Map<string, number>();
  for (const item of items) {
    requestedQuantities.set(
      item.productId,
      (requestedQuantities.get(item.productId) ?? 0) + item.quantity,
    );
  }

  for (const menuItem of menu.sections.flatMap((section) => section.items)) {
    const requestedQuantity = requestedQuantities.get(menuItem.id) ?? 0;
    if (menuItem.remaining !== null && requestedQuantity > menuItem.remaining) {
      return menuItem.remaining === 0
        ? `${menuItem.name} acabou. Tire do pedido para continuar.`
        : `Só restam ${menuItem.remaining} de ${menuItem.name}. Ajuste a quantidade.`;
    }
  }
  return null;
}

export async function placeOnlineOrder(
  menuSlug: string,
  input: PlaceOnlineOrderInput,
): Promise<ActionResult<OnlineOrderId>> {
  const parsedInput = placeOnlineOrderSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira o pedido e tente de novo.");
  }

  const { onlineOrderId, deviceId, customerName, customerPhone, items } =
    parsedInput.data;
  const stockShortageMessage = await findStockShortage(menuSlug, items);
  if (stockShortageMessage) return actionFailure(stockShortageMessage);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_online_order", {
    p_slug: menuSlug,
    p_online_order_id: onlineOrderId,
    p_device_id: deviceId,
    p_customer_name: customerName,
    p_items: items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      note: item.note,
      addon_ids: item.addonIds ?? [],
    })),
  });

  if (error) {
    return actionFailure(
      getOnlineOrderErrorMessage(error, "Não foi possível enviar o pedido."),
    );
  }

  if (customerPhone) {
    await supabase.rpc("set_online_order_phone", {
      p_online_order_id: onlineOrderId,
      p_device_id: deviceId,
      p_phone: customerPhone,
    });
  }

  return actionSuccess(data as OnlineOrderId);
}

export async function getOnlineOrderStatus(
  onlineOrderId: string,
): Promise<ActionResult<PublicOnlineOrder>> {
  if (!onlineOrderIdSchema.safeParse(onlineOrderId).success) {
    return actionFailure("Pedido não encontrado.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_online_order_status", {
    p_online_order_id: onlineOrderId,
  });
  const parsedOrder = publicOnlineOrderSchema.safeParse(data);

  if (error || !parsedOrder.success) {
    return actionFailure("Pedido não encontrado.");
  }

  return actionSuccess({
    ...parsedOrder.data,
    items: toOnlineOrderItems(parsedOrder.data.items),
  });
}

export async function listPendingOnlineOrders(
  organizationId: OrganizationId,
): Promise<ActionResult<PendingOnlineOrder[]>> {
  if (!(await hasModuleAccess(organizationId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("online_orders")
    .select("id, customer_name, note, total, created_at, items")
    .eq("organization_id", organizationId)
    .eq("status", "pending")
    .order("created_at");

  if (error) {
    return databaseFailure(
      "Não foi possível carregar os pedidos online.",
      error,
    );
  }

  return actionSuccess(
    data.map((row) => ({
      id: row.id as OnlineOrderId,
      customerName: row.customer_name,
      note: row.note,
      total: row.total,
      createdAt: row.created_at,
      items: toOnlineOrderItems(row.items),
    })),
  );
}

export async function acceptOnlineOrder(
  onlineOrderId: OnlineOrderId,
): Promise<ActionResult<AcceptedOnlineOrder>> {
  const supabase = await createClient();
  if (!(await hasModuleAccessToRow("online_orders", onlineOrderId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const { data, error } = await supabase
    .rpc("accept_online_order", { p_online_order_id: onlineOrderId })
    .single();

  if (error) {
    return actionFailure(
      getOnlineOrderErrorMessage(error, "Não foi possível aceitar o pedido."),
    );
  }

  const { data: acceptedOrder } = await supabase
    .from("orders")
    .select("queue_number")
    .eq("id", data.order_id)
    .maybeSingle();

  return actionSuccess({
    orderId: data.order_id as OrderId,
    customerName: data.customer_name,
    queueNumber: acceptedOrder?.queue_number ?? null,
  });
}

export async function rejectOnlineOrder(
  onlineOrderId: OnlineOrderId,
): Promise<ActionResult> {
  const supabase = await createClient();
  if (!(await hasModuleAccessToRow("online_orders", onlineOrderId, "pos"))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }
  const { error } = await supabase.rpc("reject_online_order", {
    p_online_order_id: onlineOrderId,
  });

  if (error) {
    return actionFailure(
      getOnlineOrderErrorMessage(error, "Não foi possível recusar o pedido."),
    );
  }

  return actionSuccess();
}

export async function placeWaiterOrder(
  organizationId: OrganizationId,
  input: PlaceWaiterOrderInput,
): Promise<ActionResult> {
  const parsedInput = placeWaiterOrderSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira o pedido e tente de novo.");
  }

  const { tableNumber, customerName, items } = parsedInput.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("place_waiter_order", {
    p_organization_id: organizationId,
    p_table_number: tableNumber ?? 0,
    p_customer_name: customerName,
    p_items: items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      note: item.note,
      addon_ids: item.addonIds ?? [],
    })),
  });

  if (error) {
    return actionFailure(
      getOnlineOrderErrorMessage(error, "Não foi possível enviar o pedido."),
    );
  }
  return actionSuccess();
}
