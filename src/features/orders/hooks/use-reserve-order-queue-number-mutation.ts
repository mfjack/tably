import { onlineManager, useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { reserveOrderQueueNumber } from "../actions";

export function getReserveOrderQueueNumberMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "orders",
    "reserve-queue-number",
  ] as const;
}

async function reserveQueueNumber(
  organizationId: OrganizationId,
): Promise<number | null> {
  if (!onlineManager.isOnline()) return null;
  try {
    return unwrapActionResult(await reserveOrderQueueNumber(organizationId));
  } catch {
    return null;
  }
}

export function useReserveOrderQueueNumberMutation(
  organizationId: OrganizationId,
) {
  return useMutation({
    mutationKey: getReserveOrderQueueNumberMutationKey(organizationId),
    mutationFn: () => reserveQueueNumber(organizationId),
    networkMode: "always",
  });
}
