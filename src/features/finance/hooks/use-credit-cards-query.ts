import { useQuery } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionData,
  fetchActionResult,
} from "@/lib/api/fetch-action-result";
import { organizationApiPath } from "@/lib/api/organization-api-path";
import type { listCreditCards } from "../credit-card-actions";

export function getCreditCardsQueryKey(organizationId: OrganizationId) {
  return ["organizations", organizationId, "finance", "credit-cards"] as const;
}

export function useCreditCardsQuery(
  organizationId: OrganizationId,
  isEnabled = true,
) {
  return useQuery({
    queryKey: getCreditCardsQueryKey(organizationId),
    queryFn: async () =>
      fetchActionResult<ActionData<typeof listCreditCards>>(
        organizationApiPath(organizationId, "finance/credit-cards"),
      ),
    enabled: isEnabled,
  });
}
