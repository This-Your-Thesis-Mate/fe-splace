// Type definitions for Multi-Tenant Platform

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  tenantCount: number;
  tenants?: Tenant[];
}

export interface Tenant {
  id: string;
  name: string;
  userId: string;
  userName: string;
  schema: string;
  createdAt: string;
  updatedAt: string;
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiKey {
  id: string;
  tenantId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Credit-Based Billing Types

export interface CreditBalance {
  balance: number;
  purchased: number;
  used: number;
  lastTransaction?: string;
}

export interface TopUpPackage {
  id: string;
  creditAmount: number;
  price: number;
  currency: string;
}

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED";

export interface TopUpOrder {
  id: string;
  tenantId: string;
  tenantName?: string;
  creditAmount: number;
  amount: number;
  currency: string;
  paymentMethod?: string;
  status: PaymentStatus;
  createdAt: string;
  expiredAt?: string;
  paymentUrl?: string;
}

export type TransactionType = "TOP_UP" | "USAGE" | "REFUND" | "ADJUSTMENT";

export interface UsageDetail {
  feature?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  creditCost?: number;
}

export interface CreditTransaction {
  id: string;
  tenantId: string;
  tenantName?: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  reference: string;
  description: string;
  createdAt: string;
  usageDetail?: UsageDetail;
}

export interface TokenUsage {
  id: string;
  tenantId: string;
  feature: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  creditCost: number;
  createdAt: string;
}

export interface TokenPricing {
  id: string;
  model: string;
  inputRate?: number;
  inputRatePer1k?: number;
  outputRate?: number;
  outputRatePer1k?: number;
  creditRate?: number;
  creditConversionRate?: number;
  effectiveFrom: string;
  effectiveUntil?: string;
  status?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface RevenueStats {
  totalRevenue: number;
  revenueToday: number;
  revenueThisMonth: number;
  successfulPayments: number;
  chartData: {
    date: string;
    revenue: number;
  }[];
}

export interface CreditAdjustmentPayload {
  tenantId: string;
  type: "ADD" | "DEDUCT";
  amount: number;
  reason: string;
}

export interface PaginatedParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  startDate?: string;
  endDate?: string;
  tenantId?: string;
  feature?: string;
  model?: string;
  type?: string;
  status?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

