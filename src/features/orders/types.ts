import type { ProductId } from "@/features/products/types";
import type { Brand } from "@/lib/brand";
import type { Database } from "@/lib/supabase/database.types";

export type OrderId = Brand<string, "OrderId">;

export type OrderItemId = Brand<string, "OrderItemId">;

export type PaymentMethod = Database["public"]["Enums"]["payment_method"];

export type PlacedOrder = {
  id: OrderId;
  number: number;
  queueNumber: number | null;
  total: number;
};

export type OrderItem = {
  id: OrderItemId;
  productId: ProductId | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  basePrice: number;
  addonNames: string[];
  note: string | null;
  total: number;
};

export type OrderPayment = {
  method: PaymentMethod;
  amount: number;
  amountReceived: number | null;
  surcharge: number;
};

export type OrderDetails = {
  id: OrderId;
  queueNumber: number | null;
  customerName: string | null;
  tableNumber: number | null;
  isTakeaway: boolean;
  note: string | null;
  subtotal: number;
  takeawayFee: number;
  serviceFee: number;
  discount: number;
  loyaltyReward: number;
  total: number;
  createdAt: string;
  paidAt: string | null;
  isFromMenu: boolean;
  payments: OrderPayment[];
  attendantName: string | null;
  cashierName: string | null;
  items: OrderItem[];
  isPendingSync: boolean;
};

export type OrderTabTarget = {
  orderId: OrderId;
  customerName: string;
  queueNumber?: number | null;
};
