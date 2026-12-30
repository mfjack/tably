import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { addFinancialEntryAttachments } from "../attachment-actions";
import type { FinancialEntryId } from "../types";
import { uploadFinancialDocuments } from "../upload-financial-documents";
import { useInvalidateFinance } from "./use-invalidate-finance";

type AddFinancialEntryAttachmentsVariables = {
  entryId: FinancialEntryId;
  files: readonly File[];
};

export function getAddFinancialEntryAttachmentsMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "finance",
    "attachments",
    "add",
  ] as const;
}

export function useAddFinancialEntryAttachmentsMutation(
  organizationId: OrganizationId,
) {
  const invalidateFinance = useInvalidateFinance(organizationId);

  return useMutation({
    mutationKey: getAddFinancialEntryAttachmentsMutationKey(organizationId),
    mutationFn: async ({
      entryId,
      files,
    }: AddFinancialEntryAttachmentsVariables) => {
      const uploaded = await uploadFinancialDocuments(
        organizationId,
        entryId,
        files,
      );
      return unwrapActionResult(
        await addFinancialEntryAttachments(organizationId, entryId, uploaded),
      );
    },
    onSuccess: invalidateFinance,
  });
}
