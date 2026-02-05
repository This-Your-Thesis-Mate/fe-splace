"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { loginUser, registerUser, getCurrentUser } from "@/lib/api-client"

export type UserRole = "user" | "admin"

interface AuthUser {
  id: string
  name: string
  email: string
  address: string
  role: UserRole
}

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; role: UserRole }>
  register: (data: { name: string; email: string; password: string; address?: string }) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AUTH_USER_KEY = "authUser"
const AUTH_TOKEN_KEY = "authToken"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY)
        
        if (token) {
          // Fetch fresh user data from API
          try {
            const userData = await getCurrentUser()
            console.log("📥 Fetched current user:", userData)
            
            const authUser: AuthUser = {
              id: String(userData.id),
              name: userData.name,
              email: userData.email,
              address: userData.address || "",
              role: userData.role === "ADMIN" ? "admin" : "user"
            }
            
            setUser(authUser)
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser))
          } catch (apiError) {
            console.error("Failed to fetch current user, token may be invalid:", apiError)
            // Clear invalid token
            localStorage.removeItem(AUTH_TOKEN_KEY)
            localStorage.removeItem(AUTH_USER_KEY)
          }
        }
      } catch (error) {
        console.log("❌ Error loading auth from storage:", error)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadUser()
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; role: UserRole }> => {
    try {
      const result = await loginUser({ email, password })
      console.log("📥 Login result:", result)
      
      // Token saved in loginUser function
      // Now fetch complete user data from /users/me
      const userData = await getCurrentUser()
      console.log("👤 Fetched user data:", userData)
      
      const authUser: AuthUser = {
        id: String(userData.id),
        name: userData.name,
        email: userData.email,
        address: userData.address || "",
        role: userData.role === "ADMIN" ? "admin" : "user"
      }

      console.log("✅ Setting user:", authUser)
      setUser(authUser)
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser))

      return { success: true, role: authUser.role }
    } catch (error) {
      console.error("❌ Failed to login:", error)
      return { success: false, role: "user" }
    }
  }

  const register = async (data: { name: string; email: string; password: string; address?: string }): Promise<boolean> => {
    try {
      await registerUser(data)
      return true
    } catch (error) {
      console.error("Failed to register:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(AUTH_USER_KEY)
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
