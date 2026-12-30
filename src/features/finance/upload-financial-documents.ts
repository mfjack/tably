import type { OrganizationId } from "@/features/organizations/types";
import { buildDocumentPath, getDocumentFileError } from "@/lib/document-files";
import { loadBrowserClient } from "@/lib/supabase/load-browser-client";
import {
  FINANCIAL_DOCUMENTS_BUCKET,
  MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES,
} from "./documents";
import type { FinancialEntryId } from "./types";

export type UploadedFinancialDocument = {
  path: string;
  fileName: string;
};

export async function uploadFinancialDocuments(
  organizationId: OrganizationId,
  entryId: FinancialEntryId,
  files: readonly File[],
): Promise<UploadedFinancialDocument[]> {
  const validationError = files
    .map((file) =>
      getDocumentFileError(file, MAX_FINANCIAL_DOCUMENT_SIZE_IN_MEGABYTES),
    )
    .find((error) => error !== null);
  if (validationError) throw new Error(validationError);

  const supabase = await loadBrowserClient();
  const storage = supabase.storage.from(FINANCIAL_DOCUMENTS_BUCKET);
  const uploads = await Promise.all(
    files.map(async (file) => {
      const path = buildDocumentPath(`${organizationId}/${entryId}`, file);
      const { error } = await storage.upload(path, file, {
        contentType: file.type,
      });
      return { path, fileName: file.name, isUploaded: !error };
    }),
  );

  const uploaded = uploads.filter((upload) => upload.isUploaded);
  if (uploaded.length < uploads.length) {
    if (uploaded.length > 0) {
      await storage.remove(uploaded.map((upload) => upload.path));
    }
    throw new Error("Não foi possível enviar os arquivos.");
  }

  return uploaded.map(({ path, fileName }) => ({ path, fileName }));
}
