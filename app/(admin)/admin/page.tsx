"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Building2,
  Users,
  Layers,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Ban,
  ArrowRight,
  TrendingUp,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getAllFeatures, getAllTenants, getAllUsers } from "@/lib/api-client"
import { type Tenant } from "@/lib/types"

const statusConfig = {
  ACTIVE: { label: "Aktif", variant: "default" as const, icon: CheckCircle2, color: "text-green-600 bg-green-100" },
  INACTIVE: { label: "Tidak Aktif", variant: "secondary" as const, icon: XCircle, color: "text-gray-600 bg-gray-100" },
  SUSPENDED: { label: "Ditangguhkan", variant: "destructive" as const, icon: AlertCircle, color: "text-red-600 bg-red-100" },
  CANCELLED: { label: "Dibatalkan", variant: "outline" as const, icon: Ban, color: "text-gray-600 bg-gray-100" },
}

interface AdminStats {
  totalUsers: number
  totalTenants: number
  totalFeatures: number
  averageTenantsPerUser: number
  activeSubscriptions: number
  inactiveSubscriptions: number
  suspendedSubscriptions: number
  cancelledSubscriptions: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalTenants: 0,
    totalFeatures: 0,
    averageTenantsPerUser: 0,
    activeSubscriptions: 0,
    inactiveSubscriptions: 0,
    suspendedSubscriptions: 0,
    cancelledSubscriptions: 0,
  })
  const [recentTenants, setRecentTenants] = useState<Tenant[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [users, tenants, features] = await Promise.all([
          getAllUsers(),
          getAllTenants(),
          getAllFeatures(),
        ])

        const activeSubscriptions = tenants.filter((t: Tenant) => t.subscription?.status === "ACTIVE").length
        const inactiveSubscriptions = tenants.filter((t: Tenant) => t.subscription?.status === "INACTIVE").length
        const suspendedSubscriptions = tenants.filter((t: Tenant) => t.subscription?.status === "SUSPENDED").length
        const cancelledSubscriptions = tenants.filter((t: Tenant) => t.subscription?.status === "CANCELLED").length

        setStats({
          totalUsers: users.length,
          totalTenants: tenants.length,
          totalFeatures: features.length,
          averageTenantsPerUser: users.length > 0 ? tenants.length / users.length : 0,
          activeSubscriptions,
          inactiveSubscriptions,
          suspendedSubscriptions,
          cancelledSubscriptions,
        })
        setRecentTenants(tenants.slice(0, 5))
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
      </div>

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tenant</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTenants}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              registered tenants
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Institution</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Institution registered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Features</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalFeatures}</div>
            <p className="text-xs text-muted-foreground">fitur tersedia</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">subscription aktif</p>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Status Subscription</CardTitle>
          <CardDescription>
            Summary of subscription status of all tenants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.activeSubscriptions}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <XCircle className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inactiveSubscriptions}</p>
                <p className="text-sm text-muted-foreground">Inactive</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.suspendedSubscriptions}</p>
                <p className="text-sm text-muted-foreground">Suspended</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <Ban className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.cancelledSubscriptions}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Tenants */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Newest Tenants</CardTitle>
            <CardDescription>List of newly registered tenants</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/tenants">
              See All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTenants.map((tenant) => {
              const status = statusConfig[tenant.subscription.status]
              const StatusIcon = status.icon
              return (
                <div
                  key={tenant.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{tenant.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {tenant.userName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-medium">
                        {tenant.wallet.quota.toLocaleString()} token
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tenant.subscription.features.length} features
                      </p>
                    </div>
                    <Badge variant={status.variant} className="gap-1">
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
