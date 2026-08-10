"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Building2,
  Users,
  Layers,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Coins,
  Zap,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getAllFeatures, getAllTenants, getAllUsers, getAdminRevenueStats } from "@/lib/api-client"
import { type Tenant, type RevenueStats } from "@/lib/types"
import { formatCurrency, formatToken } from "@/lib/utils"

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTenants: 0,
    totalFeatures: 0,
    averageTenantsPerUser: 0,
  })
  const [revenueStats, setRevenueStats] = useState<RevenueStats | null>(null)
  const [recentTenants, setRecentTenants] = useState<Tenant[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [users, tenants, features, revenue] = await Promise.allSettled([
          getAllUsers(),
          getAllTenants(),
          getAllFeatures(),
          getAdminRevenueStats(),
        ])

        const usersList = users.status === "fulfilled" ? users.value : []
        const tenantsList = tenants.status === "fulfilled" ? tenants.value : []
        const featuresList = features.status === "fulfilled" ? features.value : []

        setStats({
          totalUsers: usersList.length,
          totalTenants: tenantsList.length,
          totalFeatures: featuresList.length,
          averageTenantsPerUser: usersList.length > 0 ? tenantsList.length / usersList.length : 0,
        })

        if (revenue.status === "fulfilled") setRevenueStats(revenue.value)
        setRecentTenants(tenantsList.slice(0, 5))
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-muted-foreground">System-wide tenant, billing, and platform monitoring.</p>
        </div>
        <Button asChild>
          <Link href="/admin/revenue">
            <TrendingUp className="mr-2 h-4 w-4" />
            View Revenue Analytics
          </Link>
        </Button>
      </div>

      {/* Financial & Platform KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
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
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {formatCurrency(revenueStats?.totalRevenue ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground">confirmed payment volume</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">platform accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Features</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalFeatures}</div>
            <p className="text-xs text-muted-foreground">active microservices</p>
          </CardContent>
        </Card>
      </div>



      {/* Recent Tenants */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Tenants</CardTitle>
            <CardDescription>List of recently created tenants</CardDescription>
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
            {recentTenants.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No tenants yet</p>
            ) : (
              recentTenants.map((tenant) => (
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
                        {tenant.schema}
                      </p>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-muted-foreground">
                      {new Date(tenant.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
