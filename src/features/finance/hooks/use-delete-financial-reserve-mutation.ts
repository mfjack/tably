import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { deleteFinancialReserve } from "../reserve-actions";
import type { FinancialReserveId } from "../types";
import { useInvalidateFinance } from "./use-invalidate-finance";

export function getDeleteFinancialReserveMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "reserves",
    "delete",
  ] as const;
}

export function useDeleteFinancialReserveMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getDeleteFinancialReserveMutationKey(organizationId),
    mutationFn: async (reserveId: FinancialReserveId) =>
      unwrapActionResult(
        await deleteFinancialReserve(organizationId, reserveId),
      ),
    onSuccess: invalidateFinance,
  });
}
