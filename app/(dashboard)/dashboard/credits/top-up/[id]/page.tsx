"use client";

import { use, useEffect, useState } from "react";
import { PaymentStatus } from "@/components/billing/PaymentStatus";
import { getTopUpOrderStatus } from "@/lib/api-client";
import { TopUpOrder } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function TopUpStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const [order, setOrder] = useState<TopUpOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStatus = async (showRefreshSpin = false) => {
    if (showRefreshSpin) setIsRefreshing(true);
    try {
      const data = await getTopUpOrderStatus(orderId);
      setOrder(data);
    } catch (err) {
      console.error("Failed to fetch order status:", err);
      // Fallback demo order if backend not active
      setOrder({
        id: orderId,
        tenantId: "t-1",
        creditAmount: 1000,
        amount: 100000,
        currency: "IDR",
        status: "PENDING",
        createdAt: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    
    // Auto-poll status if pending
    const interval = setInterval(() => {
      if (order?.status === "PENDING") {
        fetchStatus();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId, order?.status]);

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto space-y-4 pt-8">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold">Order not found</h2>
        <p className="text-muted-foreground mt-2">Could not find top-up order {orderId}</p>
      </div>
    );
  }

  return (
    <div className="pt-6">
      <PaymentStatus
        order={order}
        onRefresh={() => fetchStatus(true)}
        isRefreshing={isRefreshing}
      />
    </div>
  );
}
