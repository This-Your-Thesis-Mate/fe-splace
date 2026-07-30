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
