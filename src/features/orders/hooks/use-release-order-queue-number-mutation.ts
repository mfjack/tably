import { useMutation } from "@tanstack/react-query";
import type { OrganizationId } from "@/features/organizations/types";
import { unwrapActionResult } from "@/lib/action-result";
import { releaseOrderQueueNumber } from "../actions";

export function getReleaseOrderQueueNumberMutationKey(
  organizationId: OrganizationId,
) {
  return [
    "organizations",
    organizationId,
    "orders",
    "release-queue-number",
  ] as const;
}

export function useReleaseOrderQueueNumberMutation(
  organizationId: OrganizationId,
) {
  return useMutation({
    mutationKey: getReleaseOrderQueueNumberMutationKey(organizationId),
    mutationFn: async (queueNumber: number) =>
      unwrapActionResult(
        await releaseOrderQueueNumber(organizationId, queueNumber),
      ),
  });
}
