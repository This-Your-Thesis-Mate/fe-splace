import { apiCall } from "@/lib/api-client";
import { RevenueStats, TopUpOrder, PaginatedParams, PaginatedResponse } from "@/lib/types";

/**
 * Admin get revenue statistics and chart data
 */
export async function getAdminRevenueStats(): Promise<RevenueStats> {
  return apiCall<RevenueStats>("/admin/revenue", { method: "GET" });
}

/**
 * Admin get payment order list with pagination and filters
 */
export async function getAdminPayments(
  params?: PaginatedParams
): Promise<PaginatedResponse<TopUpOrder>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append("page", params.page.toString());
  if (params?.limit) searchParams.append("limit", params.limit.toString());
  if (params?.status) searchParams.append("status", params.status);
  if (params?.tenantId) searchParams.append("tenantId", params.tenantId);
  if (params?.startDate) searchParams.append("startDate", params.startDate);
  if (params?.endDate) searchParams.append("endDate", params.endDate);

  const query = searchParams.toString();
  const endpoint = `/admin/payments${query ? `?${query}` : ""}`;
  return apiCall<PaginatedResponse<TopUpOrder>>(endpoint, { method: "GET" });
}
