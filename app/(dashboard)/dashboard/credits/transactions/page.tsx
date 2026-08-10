"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditTransactionTable } from "@/components/billing/CreditTransactionTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { getCreditTransactions } from "@/lib/api-client";
import { CreditTransaction } from "@/lib/types";

export default function TransactionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const typeFilter = searchParams.get("type") || "ALL";

  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTxs = async () => {
      setIsLoading(true);
      try {
        const res = await getCreditTransactions({
          page,
          limit: 10,
          type: typeFilter === "ALL" ? undefined : typeFilter,
        });

        setTransactions(res?.data || []);
        setTotalPages(res?.totalPages || 1);
      } catch (err) {
        console.error("Failed to load transactions:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTxs();
  }, [page, typeFilter]);

  const updateQueryParams = (newParams: { page?: number; type?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newParams.page !== undefined) params.set("page", newParams.page.toString());
    if (newParams.type !== undefined) {
      if (newParams.type === "ALL") params.delete("type");
      else params.set("type", newParams.type);
      params.set("page", "1"); // reset page on filter change
    }
    router.push(`/dashboard/credits/transactions?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transaction History</h1>
        <p className="text-muted-foreground">
          View all credit purchases, adjustments, and usage logs.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Credit Ledger</CardTitle>
            <CardDescription>Comprehensive audit log of credit balance changes</CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={typeFilter} onValueChange={(val) => updateQueryParams({ type: val })}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                <SelectItem value="TOP_UP">Top Up</SelectItem>
                <SelectItem value="USAGE">Usage</SelectItem>
                <SelectItem value="REFUND">Refund</SelectItem>
                <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <CreditTransactionTable transactions={transactions} isLoading={isLoading} />

          {/* Pagination */}
          <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateQueryParams({ page: page - 1 })}
                disabled={page <= 1 || isLoading}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateQueryParams({ page: page + 1 })}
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
