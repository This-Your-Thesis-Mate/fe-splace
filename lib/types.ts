// Type definitions for Multi-Tenant Platform

export interface User {
  id: string
  name: string
  email: string
  address: string
  tenantCount: number
  tenants?: Tenant[]
}

export interface Tenant {
  id: string
  name: string
  userId: string
  userName: string
  schema: string
  subscription: Subscription
  wallet: Wallet
  createdAt: string
  updatedAt: string
}

export interface Feature {
  id: string
  name: string
  description: string
  subscriptionCount: number
}

export interface Subscription {
  id: string
  tenantId: string
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "CANCELLED"
  features: Feature[]
}

export interface Wallet {
  id: string
  tenantId: string
  quota: number
}

export interface ApiKey {
  id: string
  tenantId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}
