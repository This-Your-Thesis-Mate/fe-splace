// API Client utility for frontend
// Use this to make requests to the API endpoints

import { logApiCall, logApiResponse, logApiError } from './api-debug'

// Use NEXT_PUBLIC_API_URL from environment, fallback to backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

console.log('🌐 API_BASE_URL configured as:', API_BASE_URL)

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data?: T
  error?: string
}

/**
 * Make API request with automatic token handling
 */
async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  // Get token from localStorage if available
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  // Add any custom headers from options
  if (options?.headers && typeof options.headers === 'object' && !(options.headers instanceof Headers)) {
    Object.assign(headers, options.headers)
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  logApiCall(options?.method || 'GET', endpoint, API_BASE_URL, options?.body)

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    })

    // Handle non-JSON responses
    let result: ApiResponse<T>
    try {
      result = await response.json()
    } catch (parseError) {
      logApiError(options?.method || 'GET', endpoint, new Error(`Failed to parse JSON response from ${url}. Status: ${response.status}`))
      throw new Error(`Server returned invalid JSON (Status ${response.status}). Is the backend running on ${API_BASE_URL}?`)
    }

    logApiResponse(
      options?.method || 'GET',
      endpoint,
      response.status,
      result
    )

    if (!response.ok || !result.success) {
      const errorMsg = result.message || result.error || response.statusText || 'Unknown error'
      
      // Handle "No X found" errors gracefully for list endpoints
      // Return empty array instead of throwing error (it's normal to have no data)
      if (
        response.status === 500 &&
        (options?.method === 'GET' || !options?.method) &&
        /No (users|tenants|features|subscriptions|wallets|transactions) found/i.test(errorMsg)
      ) {
        console.log(`ℹ️  ${errorMsg} - returning empty array`)
        return [] as T
      }
      
      const detailedError = new Error(`[${response.status}] ${errorMsg}`)
      logApiError(options?.method || 'GET', endpoint, detailedError)
      throw detailedError
    }

    return result.data as T
  } catch (error) {
    // Network errors (backend not reachable)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      const networkError = new Error(`Cannot connect to backend at ${API_BASE_URL}. Make sure the server is running.`)
      logApiError(options?.method || 'GET', endpoint, networkError)
      throw networkError
    }
    
    // Re-throw if already logged
    if ((error as Error).message?.includes('[') || (error as Error).message?.includes('backend')) {
      throw error
    }
    
    logApiError(options?.method || 'GET', endpoint, error)
    throw error
  }
}

// Users API - Auth
export async function registerUser(data: {
  name: string
  email: string
  password: string
  address?: string
}) {
  return apiCall('/users/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function loginUser(data: { email: string; password: string }) {
  const result = await apiCall<{ token: string; user: any }>('/users/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })

  // Save token to localStorage for future requests
  if (result && result.token) {
    localStorage.setItem('authToken', result.token)
    console.log('✅ Token saved to localStorage')
  }

  return result
}

// Get current authenticated user session
export async function getCurrentUser() {
  return apiCall<any>('/users/me', { method: 'GET' })
}

// Users API - All users (admin)
export async function getAllUsers() {
  return apiCall<any[]>('/users', { method: 'GET' })
}

export async function getUserById(userId: string) {
  return apiCall<any>(`/users/${userId}`, { method: 'GET' })
}

export async function updateUser(userId: string, data: Partial<any>) {
  return apiCall(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteUser(userId: string) {
  return apiCall(`/users/${userId}`, { method: 'DELETE' })
}

// Tenants API
export async function createTenant(data: { name: string; defaultFeatureIds?: string[] }) {
  return apiCall<any>('/tenants', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getAllTenants() {
  return apiCall<any[]>('/tenants', { method: 'GET' })
}

export async function getUserTenants() {
  return apiCall<any[]>('/tenants/me', { method: 'GET' })
}

export async function getTenantById(tenantId: string) {
  return apiCall<any>(`/tenants/${tenantId}`, { method: 'GET' })
}

export async function updateTenant(tenantId: string, data: { name?: string }) {
  return apiCall(`/tenants/${tenantId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteTenant(tenantId: string) {
  return apiCall(`/tenants/${tenantId}`, { method: 'DELETE' })
}

// Features API
export async function createFeature(data: { name: string; description?: string }) {
  return apiCall('/features', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getAllFeatures() {
  return apiCall<any[]>('/features', { method: 'GET' })
}

export async function getFeatureById(featureId: string) {
  return apiCall<any>(`/features/${featureId}`, { method: 'GET' })
}

export async function updateFeature(featureId: string, data: { name?: string; description?: string }) {
  return apiCall(`/features/${featureId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteFeature(featureId: string) {
  return apiCall(`/features/${featureId}`, { method: 'DELETE' })
}

// Subscriptions API
export async function getSubscription(tenantId: string) {
  return apiCall<any>(`/subscriptions/${tenantId}`, { method: 'GET' })
}

export async function getSubscriptionFeatures(tenantId: string) {
  return apiCall<any[]>(`/subscriptions/${tenantId}/features`, { method: 'GET' })
}

export async function addFeatureToSubscription(tenantId: string, featureId: string) {
  return apiCall(`/subscriptions/${tenantId}/features/${featureId}`, {
    method: 'POST',
  })
}

export async function removeFeatureFromSubscription(tenantId: string, featureId: string) {
  return apiCall(`/subscriptions/${tenantId}/features/${featureId}`, {
    method: 'DELETE',
  })
}

export async function updateSubscriptionStatus(
  tenantId: string,
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CANCELLED'
) {
  return apiCall(`/subscriptions/${tenantId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

// API Keys API
export async function getAllApiKeys() {
  return apiCall<any[]>('/api-keys', { method: 'GET' })
}

export async function getApiKey(tenantId: string) {
  return apiCall<any>(`/api-keys/${tenantId}`, { method: 'GET' })
}

export async function checkApiKeyStatus(tenantId: string) {
  return apiCall<{ isActive: boolean }>(`/api-keys/${tenantId}/check`, {
    method: 'GET',
  })
}

export async function revokeApiKey(tenantId: string) {
  return apiCall(`/api-keys/${tenantId}/revoke`, { method: 'POST' })
}

export async function reactivateApiKey(tenantId: string) {
  return apiCall(`/api-keys/${tenantId}/reactivate`, { method: 'POST' })
}

export async function rotateApiKey(tenantId: string) {
  return apiCall<{ newApiKey: string; message: string }>(
    `/api-keys/${tenantId}/rotate`,
    { method: 'POST' }
  )
}

// Wallets API
export async function getAllWallets() {
  return apiCall<any[]>('/wallets', { method: 'GET' })
}

export async function getWallet(tenantId: string) {
  return apiCall<any>(`/wallets/${tenantId}`, { method: 'GET' })
}

export async function getWalletQuota(tenantId: string) {
  return apiCall<{ quota: number }>(`/wallets/${tenantId}/quota`, {
    method: 'GET',
  })
}

export async function addWalletQuota(tenantId: string, amount: number) {
  return apiCall(`/wallets/${tenantId}/add`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  })
}

export async function setWalletQuota(tenantId: string, amount: number) {
  return apiCall(`/wallets/${tenantId}/set`, {
    method: 'PUT',
    body: JSON.stringify({ amount }),
  })
}
