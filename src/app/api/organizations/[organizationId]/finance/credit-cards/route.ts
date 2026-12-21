import { listCreditCards } from "@/features/finance/credit-card-actions";
import type { OrganizationId } from "@/features/organizations/types";
import { jsonActionResult } from "@/lib/api/route-responses";

export async function GET(
  _request: Request,
  {
    params,
  }: RouteContext<"/api/organizations/[organizationId]/finance/credit-cards">,
) {
  const { organizationId } = await params;
  return jsonActionResult(
    await listCreditCards(organizationId as OrganizationId),
  );
}
