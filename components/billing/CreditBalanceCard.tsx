"use client";

import Link from "next/link";
import { Wallet, AlertTriangle, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCredit } from "@/lib/utils";
import { CreditBalance } from "@/lib/types";

interface CreditBalanceCardProps {
  balanceData?: CreditBalance | null;
  isLoading?: boolean;
  lowBalanceThreshold?: number;
}

export function CreditBalanceCard({
  balanceData,
  isLoading = false,
  lowBalanceThreshold = 100,
}: CreditBalanceCardProps) {
  const currentBalance = balanceData?.balance ?? 0;
  const isLowBalance = currentBalance < lowBalanceThreshold;

  return (
    <Card className="relative overflow-hidden border-2 shadow-sm transition-all hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Current Balance
        </CardTitle>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Wallet className="h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-4 w-48" />
          </div>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-3xl font-bold tracking-tight">
                {formatCredit(currentBalance)}
              </div>
              <Button asChild size="sm">
                <Link href="/dashboard/credits/top-up">
                  Top Up
                  <ArrowUpRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {isLowBalance && (
              <div className="flex items-center gap-2 rounded-md bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-400 border border-amber-500/20">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Low credit balance. Top up your credits to continue using Splace services seamlessly.
                </span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
