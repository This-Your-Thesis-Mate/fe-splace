"use client";

import { useState } from "react";
import { History, Eye, ArrowUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCredit, formatDate } from "@/lib/utils";
import { CreditTransaction } from "@/lib/types";
import { CreditTransactionDetail } from "./CreditTransactionDetail";

interface CreditTransactionTableProps {
  transactions?: CreditTransaction[];
  isLoading?: boolean;
  onSelectTransaction?: (tx: CreditTransaction) => void;
}

export function CreditTransactionTable({
  transactions = [],
  isLoading = false,
  onSelectTransaction,
}: CreditTransactionTableProps) {
  const [selectedTx, setSelectedTx] = useState<CreditTransaction | null>(null);

  const handleOpenDetail = (tx: CreditTransaction) => {
    setSelectedTx(tx);
    if (onSelectTransaction) onSelectTransaction(tx);
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case "TOP_UP":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "USAGE":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "REFUND":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
      case "ADJUSTMENT":
        return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center bg-muted/20">
        <History className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-base font-semibold">No transactions yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your credit transactions and AI usage ledger will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow
                key={tx.id}
                className="cursor-pointer hover:bg-muted/60 transition-colors"
                onClick={() => handleOpenDetail(tx)}
              >
                <TableCell className="font-medium whitespace-nowrap text-xs">
                  {formatDate(tx.createdAt)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`font-semibold ${getBadgeVariant(tx.type)}`}>
                    {tx.type}
                  </Badge>
                </TableCell>
                <TableCell className={`text-right font-semibold whitespace-nowrap ${tx.amount > 0 ? "text-emerald-600" : "text-foreground"}`}>
                  {tx.amount > 0 ? `+${formatCredit(tx.amount)}` : formatCredit(tx.amount)}
                </TableCell>
                <TableCell className="text-right font-medium whitespace-nowrap">
                  {formatCredit(tx.balanceAfter)}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground max-w-[150px] truncate">
                  {tx.reference || tx.id}
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenDetail(tx)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <CreditTransactionDetail
        transaction={selectedTx}
        open={!!selectedTx}
        onOpenChange={(open) => !open && setSelectedTx(null)}
      />
    </>
  );
}
