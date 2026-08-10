"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Key,
  ArrowRight,
  Plus,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { type Tenant, type CreditBalance } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { getUserTenants, getCreditBalance, getUsageSummary } from "@/lib/api-client";
import { CreditSummary } from "@/components/billing/CreditSummary";
import { CreditBalanceCard } from "@/components/billing/CreditBalanceCard";

export default function DashboardPage() {
  const { user } = useAuth();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeApiKeys, setActiveApiKeys] = useState(0);
  const [balance, setBalance] = useState<CreditBalance | null>(null);
  const [totalTokens, setTotalTokens] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [tenantsData, balanceData, usageSummary] = await Promise.allSettled([
          getUserTenants(),
          getCreditBalance(),
          getUsageSummary(),
        ]);

        if (tenantsData.status === "fulfilled") setTenants(tenantsData.value);
        if (balanceData.status === "fulfilled") setBalance(balanceData.value);
        if (usageSummary.status === "fulfilled") setTotalTokens(usageSummary.value.totalTokens);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/credits">Credits Wallet</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/tenants/create">
              <Plus className="mr-2 h-4 w-4" />
              Create New Tenant
            </Link>
          </Button>
        </div>
      </div>

      {/* Credit KPI Cards */}
      <CreditSummary
        balanceData={balance}
        totalTokens={totalTokens}
        isLoading={isLoading}
      />

      {/* Tenant List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Your Tenants</CardTitle>
            <CardDescription>List of tenants you manage</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/tenants">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {tenants.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No tenants yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Create your first tenant to start using the platform
              </p>
              <Button className="mt-4" asChild>
                <Link href="/dashboard/tenants/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Tenant
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {tenants.map((tenant) => {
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
                          {tenant.schema}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/tenants/${tenant.id}`}>
                          View
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
