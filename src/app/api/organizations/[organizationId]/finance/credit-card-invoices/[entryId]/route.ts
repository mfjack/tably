import { listCreditCardInvoiceCharges } from "@/features/finance/credit-card-actions";
import type { FinancialEntryId } from "@/features/finance/types";
import type { OrganizationId } from "@/features/organizations/types";
import { jsonActionResult } from "@/lib/api/route-responses";

export async function GET(
  _request: Request,
  {
    params,
  }: RouteContext<"/api/organizations/[organizationId]/finance/credit-card-invoices/[entryId]">,
) {
  const { organizationId, entryId } = await params;
  return jsonActionResult(
    await listCreditCardInvoiceCharges(
      organizationId as OrganizationId,
      entryId as FinancialEntryId,
    ),
  );
}
