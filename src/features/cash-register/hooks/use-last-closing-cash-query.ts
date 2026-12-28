import { useQuery } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionData,
  fetchActionResult,
} from "@/lib/api/fetch-action-result";
import { organizationApiPath } from "@/lib/api/organization-api-path";
import type { getLastClosingCash } from "../actions";

export function getLastClosingCashQueryKey(organizationId: OrganizationId) {
  return [
    "organizations",
    organizationId,
    "cash-session",
    "last-closing",
  ] as const;
}

export function useLastClosingCashQuery(
  organizationId: OrganizationId,
  isEnabled: boolean,
) {
  return useQuery({
    queryKey: getLastClosingCashQueryKey(organizationId),
    queryFn: async () =>
      fetchActionResult<ActionData<typeof getLastClosingCash>>(
        organizationApiPath(organizationId, "cash-session/last-closing"),
      ),
    enabled: isEnabled,
  });
}
