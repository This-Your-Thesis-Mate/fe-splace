"use client";

import { ArrowDownLeft, ArrowUpRight, Zap, Coins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCredit, formatToken } from "@/lib/utils";
import { UsageSummaryData } from "@/lib/api/usage";

interface UsageSummaryProps {
  summary?: UsageSummaryData | null;
  isLoading?: boolean;
}

export function UsageSummary({ summary, isLoading = false }: UsageSummaryProps) {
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
            Input Tokens
          </CardTitle>
          <ArrowDownLeft className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {formatToken(summary?.totalInputTokens ?? 0, true)}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatToken(summary?.totalInputTokens ?? 0)} tokens sent
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Output Tokens
          </CardTitle>
          <ArrowUpRight className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {formatToken(summary?.totalOutputTokens ?? 0, true)}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatToken(summary?.totalOutputTokens ?? 0)} tokens generated
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Tokens
          </CardTitle>
          <Zap className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {formatToken(summary?.totalTokens ?? 0, true)}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatToken(summary?.totalTokens ?? 0)} total tokens processed
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Credit Used
          </CardTitle>
          <Coins className="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCredit(summary?.totalCreditUsed ?? 0)}
          </div>
          <p className="text-xs text-muted-foreground">Billed based on token rates</p>
        </CardContent>
      </Card>
    </div>
  );
}
