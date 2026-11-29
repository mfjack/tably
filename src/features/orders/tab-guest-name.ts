import type { OrderDetails } from "./types";

const TABLE_PREFIX_PATTERN = /^Mesa \d+(?: · )?/;

export function getTabGuestName({
  customerName,
  tableNumber,
}: Pick<OrderDetails, "customerName" | "tableNumber">): string | null {
  if (customerName === null) return null;
  if (tableNumber === null) return customerName;
  return customerName.replace(TABLE_PREFIX_PATTERN, "").trim() || null;
}
