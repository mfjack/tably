import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionData,
  fetchActionResult,
} from "@/lib/api/fetch-action-result";
import { organizationApiPath } from "@/lib/api/organization-api-path";
import type { getSalesReport } from "../actions";
import type { SalesReportSelection } from "../types";

export function getSalesReportQueryKey(
  organizationId: OrganizationId,
  selection: SalesReportSelection,
) {
  return ["organizations", organizationId, "sales-report", selection] as const;
}

export function useSalesReportQuery(
  organizationId: OrganizationId,
  selection: SalesReportSelection,
) {
  return useQuery({
    queryKey: getSalesReportQueryKey(organizationId, selection),
    queryFn: async () =>
      fetchActionResult<ActionData<typeof getSalesReport>>(
        organizationApiPath(organizationId, "sales-report", {
          period: selection,
        }),
      ),
    placeholderData: keepPreviousData,
  });
}
