"use client";

import { BarChart3 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCredit, formatDate, formatToken } from "@/lib/utils";
import { TokenUsage } from "@/lib/types";

interface UsageTableProps {
  usageLogs?: TokenUsage[];
  isLoading?: boolean;
}

export function UsageTable({ usageLogs = [], isLoading = false }: UsageTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (usageLogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center bg-muted/20">
        <BarChart3 className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-base font-semibold">No usage data yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your AI token consumption log per feature and model will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Date</TableHead>
            <TableHead>Feature</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="text-right">Input</TableHead>
            <TableHead className="text-right">Output</TableHead>
            <TableHead className="text-right">Total Tokens</TableHead>
            <TableHead className="text-right">Credit Cost</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usageLogs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-medium whitespace-nowrap text-xs">
                {formatDate(log.createdAt)}
              </TableCell>
              <TableCell className="font-semibold text-sm">
                {log.feature}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-mono text-xs">
                  {log.model}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono text-xs">
                {formatToken(log.inputTokens)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs">
                {formatToken(log.outputTokens)}
              </TableCell>
              <TableCell className="text-right font-mono font-bold text-xs">
                {formatToken(log.totalTokens)}
              </TableCell>
              <TableCell className="text-right font-semibold text-xs text-primary">
                {formatCredit(log.creditCost)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
