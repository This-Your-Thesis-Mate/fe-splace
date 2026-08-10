"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ArrowRight, History, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditBalanceCard } from "@/components/billing/CreditBalanceCard";
import { CreditSummary } from "@/components/billing/CreditSummary";
import { CreditTransactionTable } from "@/components/billing/CreditTransactionTable";
import { getCreditBalance, getCreditTransactions, getUsageSummary } from "@/lib/api-client";
import { CreditBalance, CreditTransaction } from "@/lib/types";

export default function CreditsWalletPage() {
  const [balance, setBalance] = useState<CreditBalance | null>(null);
  const [recentTxs, setRecentTxs] = useState<CreditTransaction[]>([]);
  const [totalTokens, setTotalTokens] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [balanceRes, txsRes, usageRes] = await Promise.allSettled([
          getCreditBalance(),
          getCreditTransactions({ page: 1, limit: 5 }),
          getUsageSummary(),
        ]);

        if (balanceRes.status === "fulfilled") setBalance(balanceRes.value);
        if (txsRes.status === "fulfilled") setRecentTxs(txsRes.value?.data || []);
        if (usageRes.status === "fulfilled") setTotalTokens(usageRes.value?.totalTokens || 0);
      } catch (err) {
        console.error("Failed to load credits wallet data:", err);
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
          <h1 className="text-2xl font-bold tracking-tight">Credits Wallet</h1>
          <p className="text-muted-foreground">
            Manage your credit balance, top up credits, and review usage ledger.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/credits/top-up">
            <Plus className="mr-2 h-4 w-4" />
            Top Up Credits
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <CreditBalanceCard balanceData={balance} isLoading={isLoading} />
        </div>
        <div className="md:col-span-2">
          <CreditSummary balanceData={balance} totalTokens={totalTokens} isLoading={isLoading} />
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Recent Transactions
            </CardTitle>
            <CardDescription>Latest credit top-ups, adjustments, and AI usages</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/credits/transactions">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <CreditTransactionTable transactions={recentTxs} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
