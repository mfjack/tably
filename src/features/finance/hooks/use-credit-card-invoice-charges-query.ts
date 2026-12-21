import { useQuery } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionData,
  fetchActionResult,
} from "@/lib/api/fetch-action-result";
import { organizationApiPath } from "@/lib/api/organization-api-path";
import type { listCreditCardInvoiceCharges } from "../credit-card-actions";
import type { FinancialEntryId } from "../types";

export function getCreditCardInvoiceChargesQueryKey(
  organizationId: OrganizationId,
  invoiceEntryId: FinancialEntryId | null,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "credit-card-invoices",
    invoiceEntryId,
  ] as const;
}

export function useCreditCardInvoiceChargesQuery(
  organizationId: OrganizationId,
  invoiceEntryId: FinancialEntryId | null,
) {
  return useQuery({
    queryKey: getCreditCardInvoiceChargesQueryKey(
      organizationId,
      invoiceEntryId,
    ),
    queryFn: async () =>
      fetchActionResult<ActionData<typeof listCreditCardInvoiceCharges>>(
        organizationApiPath(
          organizationId,
          `finance/credit-card-invoices/${invoiceEntryId}`,
        ),
      ),
    enabled: invoiceEntryId !== null,
  });
}
