import { apiCall } from "@/lib/api-client";
import { TokenPricing } from "@/lib/types";

/**
 * Get active token pricing rates
 */
export async function getTokenPricing(): Promise<TokenPricing[]> {
  return apiCall<TokenPricing[]>("/pricing", { method: "GET" });
}

/**
 * Get token pricing history (admin or public display)
 */
export async function getPricingHistory(): Promise<TokenPricing[]> {
  return apiCall<TokenPricing[]>("/pricing/history", { method: "GET" });
}

/**
 * Admin create new token pricing version
 */
export async function createTokenPricing(data: {
  model: string;
  inputRatePer1k?: number;
  outputRatePer1k?: number;
  inputRate?: number;
  outputRate?: number;
  creditConversionRate?: number;
  effectiveFrom: string;
}): Promise<TokenPricing> {
  const inputRateVal = data.inputRate ?? data.inputRatePer1k ?? 0;
  const outputRateVal = data.outputRate ?? data.outputRatePer1k ?? 0;

  return apiCall<TokenPricing>("/pricing", {
    method: "POST",
    body: JSON.stringify({
      model: data.model,
      inputRate: inputRateVal,
      outputRate: outputRateVal,
      creditRate: data.creditConversionRate || 1.0,
      effectiveFrom: data.effectiveFrom,
    }),
  });
}

/**
 * Admin delete token pricing version
 */
export async function deleteTokenPricing(id: string | number): Promise<void> {
  return apiCall<void>(`/pricing/${id}`, { method: "DELETE" });
}

/**
 * Admin deactivate token pricing version
 */
export async function deactivateTokenPricing(id: string | number): Promise<void> {
  return apiCall<void>(`/pricing/${id}/deactivate`, { method: "PATCH" });
}

