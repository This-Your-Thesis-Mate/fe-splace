// API call logger and debugger
export function logApiCall(
  method: string,
  endpoint: string,
  baseUrl: string,
  body?: any
) {
  console.group(`🔵 API Call: ${method} ${endpoint}`)
  console.log('URL:', `${baseUrl}${endpoint}`)
  console.log('Method:', method)
  if (body) {
    console.log('Body:', body)
  }
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
  console.log('Auth Token:', token ? `${token.substring(0, 20)}...` : 'None')
  console.groupEnd()
}

export function logApiResponse(
  method: string,
  endpoint: string,
  status: number,
  data: any
) {
  const statusColor = status >= 200 && status < 300 ? '🟢' : '🔴'
  console.group(`${statusColor} API Response: ${method} ${endpoint} (${status})`)
  console.log('Data:', data)
  console.groupEnd()
}

export function logApiError(
  method: string,
  endpoint: string,
  error: any
) {
  console.group(`🔴 API Error: ${method} ${endpoint}`)
  console.error('Error:', error)
  console.groupEnd()
}
