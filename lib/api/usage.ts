import { apiCall } from "@/lib/api-client";
import { TokenUsage, PaginatedParams, PaginatedResponse } from "@/lib/types";

export interface UsageSummaryData {
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  totalCreditUsed: number;
}

/**
 * Get paginated token usage logs
 */
export async function getTokenUsage(
  params?: PaginatedParams
): Promise<PaginatedResponse<TokenUsage>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append("page", params.page.toString());
  if (params?.limit) searchParams.append("limit", params.limit.toString());
  if (params?.feature) searchParams.append("feature", params.feature);
  if (params?.model) searchParams.append("model", params.model);
  if (params?.startDate) searchParams.append("startDate", params.startDate);
  if (params?.endDate) searchParams.append("endDate", params.endDate);
  if (params?.tenantId) searchParams.append("tenantId", params.tenantId);

  const query = searchParams.toString();
  const endpoint = `/credits/usage${query ? `?${query}` : ""}`;
  return apiCall<PaginatedResponse<TokenUsage>>(endpoint, { method: "GET" });
}

/**
 * Get aggregated usage summary
 */
export async function getUsageSummary(
  params?: PaginatedParams
): Promise<UsageSummaryData> {
  const searchParams = new URLSearchParams();
  if (params?.startDate) searchParams.append("startDate", params.startDate);
  if (params?.endDate) searchParams.append("endDate", params.endDate);
  if (params?.feature) searchParams.append("feature", params.feature);
  if (params?.model) searchParams.append("model", params.model);

  const query = searchParams.toString();
  const endpoint = `/credits/usage/summary${query ? `?${query}` : ""}`;
  return apiCall<UsageSummaryData>(endpoint, { method: "GET" });
}
