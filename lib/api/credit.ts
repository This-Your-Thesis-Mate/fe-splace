import { apiCall } from "@/lib/api-client";
import {
  CreditBalance,
  CreditTransaction,
  CreditAdjustmentPayload,
  PaginatedParams,
  PaginatedResponse,
} from "@/lib/types";

/**
 * Get tenant credit balance
 */
export async function getCreditBalance(): Promise<CreditBalance> {
  return apiCall<CreditBalance>("/credits/balance", { method: "GET" });
}

/**
 * Get credit transactions ledger with pagination & filter
 */
export async function getCreditTransactions(
  params?: PaginatedParams
): Promise<PaginatedResponse<CreditTransaction>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append("page", params.page.toString());
  if (params?.limit) searchParams.append("limit", params.limit.toString());
  if (params?.type) searchParams.append("type", params.type);
  if (params?.startDate) searchParams.append("startDate", params.startDate);
  if (params?.endDate) searchParams.append("endDate", params.endDate);
  if (params?.tenantId) searchParams.append("tenantId", params.tenantId);

  const query = searchParams.toString();
  const endpoint = `/credits/transactions${query ? `?${query}` : ""}`;
  return apiCall<PaginatedResponse<CreditTransaction>>(endpoint, { method: "GET" });
}

/**
 * Get credit transaction detail by ID
 */
export async function getTransactionDetail(id: string): Promise<CreditTransaction> {
  return apiCall<CreditTransaction>(`/credits/transactions/${id}`, { method: "GET" });
}

/**
 * Admin credit adjustment for tenant
 */
export async function adjustCredit(data: CreditAdjustmentPayload): Promise<CreditTransaction> {
  return apiCall<CreditTransaction>("/admin/credits/adjustment", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
