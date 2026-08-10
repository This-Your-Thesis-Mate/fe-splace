"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PaymentTable } from "@/components/admin/PaymentTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { getAdminPayments } from "@/lib/api-client";
import { TopUpOrder } from "@/lib/types";

export default function AdminPaymentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const statusFilter = searchParams.get("status") || "ALL";

  const [orders, setOrders] = useState<TopUpOrder[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      setIsLoading(true);
      try {
        const res = await getAdminPayments({
          page,
          limit: 10,
          status: statusFilter === "ALL" ? undefined : statusFilter,
        });

        setOrders(res?.data || []);
        setTotalPages(res?.totalPages || 1);
      } catch (err) {
        console.error("Failed to fetch payments:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [page, statusFilter]);

  const updateFilters = (newParams: { status?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newParams.page !== undefined) params.set("page", newParams.page.toString());
    if (newParams.status !== undefined) {
      if (newParams.status === "ALL") params.delete("status");
      else params.set("status", newParams.status);
      params.set("page", "1");
    }
    router.push(`/admin/payments?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payment Management</h1>
        <p className="text-muted-foreground">
          Audit top-up transactions, payment statuses, and revenue records across all tenants.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Tenant Payment Orders</CardTitle>
            <CardDescription>Comprehensive log of top-up sessions and payment gateway states</CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={(val) => updateFilters({ status: val })}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="SUCCESS">SUCCESS</SelectItem>
                <SelectItem value="PENDING">PENDING</SelectItem>
                <SelectItem value="FAILED">FAILED</SelectItem>
                <SelectItem value="EXPIRED">EXPIRED</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <PaymentTable orders={orders} isLoading={isLoading} />

          {/* Pagination */}
          <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateFilters({ page: page - 1 })}
                disabled={page <= 1 || isLoading}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateFilters({ page: page + 1 })}
                disabled={page >= totalPages || isLoading}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
