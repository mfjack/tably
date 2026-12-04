import { useQuery } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionData,
  fetchActionResult,
} from "@/lib/api/fetch-action-result";
import { organizationApiPath } from "@/lib/api/organization-api-path";
import type { listFinancialReserves } from "../reserve-actions";

export function getFinancialReservesQueryKey(organizationId: OrganizationId) {
  return ["organizations", organizationId, "finance", "reserves"] as const;
}

export function useFinancialReservesQuery(organizationId: OrganizationId) {
  return useQuery({
    queryKey: getFinancialReservesQueryKey(organizationId),
    queryFn: async () =>
      fetchActionResult<ActionData<typeof listFinancialReserves>>(
        organizationApiPath(organizationId, "finance/reserves"),
      ),
  });
}
