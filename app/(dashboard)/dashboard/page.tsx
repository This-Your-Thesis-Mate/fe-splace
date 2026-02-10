"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Key,
  Wallet,
  ArrowRight,
  Plus,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Tenant } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { getApiKey, getUserTenants } from "@/lib/api-client";

const statusConfig = {
  ACTIVE: { label: "Aktif", variant: "default" as const, icon: CheckCircle2 },
  INACTIVE: {
    label: "Tidak Aktif",
    variant: "secondary" as const,
    icon: XCircle,
  },
  SUSPENDED: {
    label: "Ditangguhkan",
    variant: "destructive" as const,
    icon: AlertCircle,
  },
  CANCELLED: {
    label: "Dibatalkan",
    variant: "outline" as const,
    icon: XCircle,
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeApiKeys, setActiveApiKeys] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tenantsData = await getUserTenants();
        setTenants(tenantsData);

        const apiKeys = await Promise.all(
          tenantsData.map((tenant) => getApiKey(tenant.id).catch(() => null)),
        );
        const activeCount = apiKeys.filter((key) => key?.isActive).length;
        setActiveApiKeys(activeCount);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      }
    };

    fetchData();
  }, []);

  const totalQuota = tenants.reduce(
    (sum, t) => sum + (t.wallet?.quota ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tenants/create">
            <Plus className="mr-2 h-4 w-4" />
            Buat Tenant Baru
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tenant</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length}</div>
            <p className="text-xs text-muted-foreground">registered tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active API Keys
            </CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeApiKeys}</div>
            <p className="text-xs text-muted-foreground">
              of {tenants.length} tenants
            </p>
          </CardContent>
        </Card>
        <Link href="/dashboard/wallet" className="block">
          <Card className="hover:bg-muted/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Quota</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalQuota.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                tokens from all tenants
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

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
                const status = statusConfig[tenant.subscription.status];
                const StatusIcon = status.icon;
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
                          {tenant.subscription.features.length} active features
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={status.variant} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/tenants/${tenant.id}`}>
                          Detail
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
