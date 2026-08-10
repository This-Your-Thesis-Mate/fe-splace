"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Wallet, History, BarChart3, CreditCard, PlusCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditTransactionTable } from "@/components/billing/CreditTransactionTable";
import { UsageTable } from "@/components/billing/UsageTable";
import { PaymentTable } from "@/components/admin/PaymentTable";
import { CreditAdjustmentDialog } from "@/components/admin/CreditAdjustmentDialog";
import {
  getTenantById,
  getCreditTransactions,
  getTokenUsage,
  getAdminPayments,
  adjustCredit,
} from "@/lib/api-client";
import { Tenant, CreditTransaction, TokenUsage, TopUpOrder, CreditAdjustmentPayload } from "@/lib/types";
import { formatCredit, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminTenantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const tenantId = resolvedParams.id;

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [usageLogs, setUsageLogs] = useState<TokenUsage[]>([]);
  const [payments, setPayments] = useState<TopUpOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdjModal, setShowAdjModal] = useState(false);

  const fetchTenantData = async () => {
    setIsLoading(true);
    try {
      const [tenantData, txsData, usageData, paymentsData] = await Promise.allSettled([
        getTenantById(tenantId),
        getCreditTransactions({ tenantId, limit: 10 }),
        getTokenUsage({ tenantId, limit: 10 }),
        getAdminPayments({ tenantId, limit: 10 }),
      ]);

      if (tenantData.status === "fulfilled") setTenant(tenantData.value);
      if (txsData.status === "fulfilled") setTransactions(txsData.value?.data || []);
      if (usageData.status === "fulfilled") setUsageLogs(usageData.value?.data || []);
      if (paymentsData.status === "fulfilled") setPayments(paymentsData.value?.data || []);
    } catch (err) {
      console.error("Failed to load tenant detail:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantData();
  }, [tenantId]);

  const handleConfirmAdjustment = async (payload: CreditAdjustmentPayload) => {
    await adjustCredit(payload);
    await fetchTenantData();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/tenants">
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{tenant?.name || tenantId}</h1>
              <Badge variant="outline">{tenant?.schema}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Tenant ID: {tenantId}</p>
          </div>
        </div>

        <Button onClick={() => setShowAdjModal(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Credit Adjustment
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="credit">Credit Balance</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="usage">Token Usage</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Owner / User
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{tenant?.userName || "-"}</div>
                <p className="text-xs text-muted-foreground">{tenant?.userId}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Created At
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{formatDate(tenant?.createdAt)}</div>
                <p className="text-xs text-muted-foreground">Registration date</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Database Schema
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-mono font-bold">{tenant?.schema}</div>
                <p className="text-xs text-muted-foreground">Isolated database schema</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="credit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Credit Summary</CardTitle>
              <CardDescription>Wallet metrics for this tenant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg bg-muted/20">
                  <span className="text-xs text-muted-foreground">Current Credit Balance</span>
                  <p className="text-2xl font-bold text-primary mt-1">
                    {formatCredit(transactions[0]?.balanceAfter ?? 0)}
                  </p>
                </div>
                <div className="p-4 border rounded-lg bg-muted/20">
                  <span className="text-xs text-muted-foreground">Total Transactions</span>
                  <p className="text-2xl font-bold mt-1">{transactions.length}</p>
                </div>
                <div className="p-4 border rounded-lg bg-muted/20">
                  <span className="text-xs text-muted-foreground">Payments Made</span>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">{payments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Ledger History</CardTitle>
              <CardDescription>Recent credit transactions for this tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <CreditTransactionTable transactions={transactions} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage">
          <Card>
            <CardHeader>
              <CardTitle>Token Consumption</CardTitle>
              <CardDescription>AI usage logs for this tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <UsageTable usageLogs={usageLogs} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Top-Up Orders</CardTitle>
              <CardDescription>Payment status history for this tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <PaymentTable orders={payments} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreditAdjustmentDialog
        tenantId={tenantId}
        tenantName={tenant?.name}
        open={showAdjModal}
        onOpenChange={setShowAdjModal}
        onConfirmAdjustment={handleConfirmAdjustment}
      />
    </div>
  );
}
