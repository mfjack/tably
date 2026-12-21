import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { setCreditCardArchived } from "../credit-card-actions";
import type { CreditCardId } from "../types";
import { useInvalidateFinance } from "./use-invalidate-finance";

type SetCreditCardArchivedVariables = {
  creditCardId: CreditCardId;
  isArchived: boolean;
};

export function getSetCreditCardArchivedMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "credit-cards",
    "archive",
  ] as const;
}

export function useSetCreditCardArchivedMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getSetCreditCardArchivedMutationKey(organizationId),
    mutationFn: async ({
      creditCardId,
      isArchived,
    }: SetCreditCardArchivedVariables) =>
      unwrapActionResult(
        await setCreditCardArchived(organizationId, creditCardId, isArchived),
      ),
    onSuccess: invalidateFinance,
  });
}
