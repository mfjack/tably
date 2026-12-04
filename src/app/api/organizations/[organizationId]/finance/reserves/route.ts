import { listFinancialReserves } from "@/features/finance/reserve-actions";
import type { OrganizationId } from "@/features/organizations/types";
import { jsonActionResult } from "@/lib/api/route-responses";

export async function GET(
  _request: Request,
  {
    params,
  }: RouteContext<"/api/organizations/[organizationId]/finance/reserves">,
) {
  const { organizationId } = await params;
  return jsonActionResult(
    await listFinancialReserves(organizationId as OrganizationId),
  );
}
