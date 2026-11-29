import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { renameOrderCustomer } from "../tab-actions";
import type { OrderId } from "../types";
import { useInvalidateOrders } from "./use-invalidate-orders";

type RenameOrderCustomerVariables = {
  orderId: OrderId;
  customerName: string;
};

export function getRenameOrderCustomerMutationKey(
  organizationId: OrganizationId,
) {
  return ["organizations", organizationId, "orders", "rename"] as const;
}

export function useRenameOrderCustomerMutation(organizationId: OrganizationId) {
  const invalidateOrders = useInvalidateOrders(organizationId);

  return useMutation({
    mutationKey: getRenameOrderCustomerMutationKey(organizationId),
    mutationFn: async ({
      orderId,
      customerName,
    }: RenameOrderCustomerVariables) =>
      unwrapActionResult(await renameOrderCustomer(orderId, customerName)),
    onSuccess: invalidateOrders,
  });
}
