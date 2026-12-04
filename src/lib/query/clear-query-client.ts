import type { QueryClient } from "@tanstack/react-query";

export async function clearQueryClient(queryClient: QueryClient) {
  await queryClient.cancelQueries();
  queryClient.clear();
}
