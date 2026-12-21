import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { saveCreditCard } from "../credit-card-actions";
import type { CreditCardInput } from "../schemas";
import type { CreditCardId } from "../types";
import { useInvalidateFinance } from "./use-invalidate-finance";

type SaveCreditCardVariables = {
  creditCardId: CreditCardId | null;
  input: CreditCardInput;
};

export function getSaveCreditCardMutationKey(organizationId: OrganizationId) {
  return [
    "organizations",
    organizationId,
    "finance",
    "credit-cards",
    "save",
  ] as const;
}

export function useSaveCreditCardMutation(organizationId: OrganizationId) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getSaveCreditCardMutationKey(organizationId),
    mutationFn: async ({ creditCardId, input }: SaveCreditCardVariables) =>
      unwrapActionResult(
        await saveCreditCard(organizationId, creditCardId, input),
      ),
    onSuccess: invalidateFinance,
  });
}
