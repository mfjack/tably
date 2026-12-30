import { useMutation } from "@tanstack/react-query";
import { useInvalidateFinance } from "@/features/finance/hooks/use-invalidate-finance";
import type { FinancialEntryId } from "@/features/finance/types";
import { uploadFinancialDocuments } from "@/features/finance/upload-financial-documents";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { addCashWithdrawalAttachments } from "../actions";

type AddCashWithdrawalAttachmentsVariables = {
  entryId: FinancialEntryId;
  files: readonly File[];
};

export function getAddCashWithdrawalAttachmentsMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "cash-session",
    "withdrawal-attachments",
  ] as const;
}

export function useAddCashWithdrawalAttachmentsMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getAddCashWithdrawalAttachmentsMutationKey(organizationId),
    mutationFn: async ({
      entryId,
      files,
    }: AddCashWithdrawalAttachmentsVariables) => {
      const uploaded = await uploadFinancialDocuments(
        organizationId,
        entryId,
        files,
      );
      return unwrapActionResult(
        await addCashWithdrawalAttachments(organizationId, entryId, uploaded),
      );
    },
    networkMode: "online",
    onSuccess: invalidateFinance,
  });
}
