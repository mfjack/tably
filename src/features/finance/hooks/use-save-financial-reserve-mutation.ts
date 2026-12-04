import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { saveFinancialReserve } from "../reserve-actions";
import type { ReserveInput } from "../schemas";
import type { FinancialReserveId } from "../types";
import { useInvalidateFinance } from "./use-invalidate-finance";

type SaveFinancialReserveVariables = {
  reserveId: FinancialReserveId | null;
  input: ReserveInput;
};

export function getSaveFinancialReserveMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "reserves",
    "save",
  ] as const;
}

export function useSaveFinancialReserveMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getSaveFinancialReserveMutationKey(organizationId),
    mutationFn: async ({ reserveId, input }: SaveFinancialReserveVariables) =>
      unwrapActionResult(
        await saveFinancialReserve(organizationId, reserveId, input),
      ),
    onSuccess: invalidateFinance,
  });
}
