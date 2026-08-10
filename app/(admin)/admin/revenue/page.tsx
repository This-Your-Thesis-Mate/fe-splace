"use client";

import { useEffect, useState } from "react";
import { RevenueSummary } from "@/components/admin/RevenueSummary";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { PaymentTable } from "@/components/admin/PaymentTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminRevenueStats, getAdminPayments } from "@/lib/api-client";
import { RevenueStats, TopUpOrder } from "@/lib/types";

export default function AdminRevenuePage() {
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [recentPayments, setRecentPayments] = useState<TopUpOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [statsRes, paymentsRes] = await Promise.allSettled([
          getAdminRevenueStats(),
          getAdminPayments({ page: 1, limit: 5 }),
        ]);

        if (statsRes.status === "fulfilled") setStats(statsRes.value);
        if (paymentsRes.status === "fulfilled") setRecentPayments(paymentsRes.value?.data || []);
      } catch (err) {
        console.error("Failed to load revenue data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Revenue Dashboard</h1>
        <p className="text-muted-foreground">
          Financial performance monitoring based on successful payment confirmations.
        </p>
      </div>

      <RevenueSummary stats={stats} isLoading={isLoading} />

      <RevenueChart data={stats?.chartData} isLoading={isLoading} />

      <Card>
        <CardHeader>
          <CardTitle>Recent Confirmed Payments</CardTitle>
          <CardDescription>Latest top-up payment orders processed by backend</CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentTable orders={recentPayments} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
