"use client";

import { Wallet, ArrowDownRight, Zap, ShoppingBag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCredit, formatCurrency, formatToken } from "@/lib/utils";
import { CreditBalance } from "@/lib/types";

interface CreditSummaryProps {
  balanceData?: CreditBalance | null;
  totalTokens?: number;
  totalSpentAmount?: number;
  isLoading?: boolean;
}

export function CreditSummary({
  balanceData,
  totalTokens = 0,
  totalSpentAmount = 0,
  isLoading = false,
}: CreditSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-28 mb-1" />
              <Skeleton className="h-3 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Current Balance
          </CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCredit(balanceData?.balance ?? 0)}
          </div>
          <p className="text-xs text-muted-foreground">Available for AI features</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Purchased
          </CardTitle>
          <ShoppingBag className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCredit(balanceData?.purchased ?? 0)}
          </div>
          <p className="text-xs text-muted-foreground">
            Total value {formatCurrency(totalSpentAmount)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Credit Used
          </CardTitle>
          <ArrowDownRight className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCredit(balanceData?.used ?? 0)}
          </div>
          <p className="text-xs text-muted-foreground">Consumed by features</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Token Usage
          </CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatToken(totalTokens, true)} Tokens
          </div>
          <p className="text-xs text-muted-foreground">
            {formatToken(totalTokens)} total tokens
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
