import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { addFinancialReserveMovement } from "../reserve-actions";
import type { ReserveMovementInput } from "../schemas";
import type { FinancialReserveId } from "../types";
import { useInvalidateFinance } from "./use-invalidate-finance";

type AddFinancialReserveMovementVariables = {
  reserveId: FinancialReserveId;
  input: ReserveMovementInput;
};

export function getAddFinancialReserveMovementMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "reserves",
    "movements",
    "add",
  ] as const;
}

export function useAddFinancialReserveMovementMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getAddFinancialReserveMovementMutationKey(organizationId),
    mutationFn: async ({
      reserveId,
      input,
    }: AddFinancialReserveMovementVariables) =>
      unwrapActionResult(
        await addFinancialReserveMovement(organizationId, reserveId, input),
      ),
    onSuccess: invalidateFinance,
  });
}
