import { apiCall } from "@/lib/api-client";
import { TopUpPackage, TopUpOrder } from "@/lib/types";

/**
 * Get available top-up packages
 */
export async function getTopUpPackages(): Promise<TopUpPackage[]> {
  return apiCall<TopUpPackage[]>("/credits/top-up-packages", { method: "GET" });
}

/**
 * Create a new top-up order
 */
export async function createTopUpOrder(data: { creditAmount: number }): Promise<TopUpOrder> {
  return apiCall<TopUpOrder>("/credits/top-ups", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Get top-up order status
 */
export async function getTopUpOrderStatus(orderId: string): Promise<TopUpOrder> {
  return apiCall<TopUpOrder>(`/credits/top-ups/${orderId}`, { method: "GET" });
}
