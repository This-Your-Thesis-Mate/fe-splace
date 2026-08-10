"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatCredit, formatDate, formatToken } from "@/lib/utils";
import { CreditTransaction } from "@/lib/types";

interface CreditTransactionDetailProps {
  transaction: CreditTransaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreditTransactionDetail({
  transaction,
  open,
  onOpenChange,
}: CreditTransactionDetailProps) {
  if (!transaction) return null;

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case "TOP_UP":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "USAGE":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "REFUND":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "ADJUSTMENT":
        return "bg-purple-500/10 text-purple-600 border-purple-500/20";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <DialogTitle>Transaction Detail</DialogTitle>
            <Badge className={`font-semibold ${getBadgeVariant(transaction.type)}`}>
              {transaction.type}
            </Badge>
          </div>
          <DialogDescription className="font-mono text-xs">
            Ref: {transaction.reference || transaction.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm my-2">
          <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/40 border">
            <div>
              <p className="text-xs text-muted-foreground">Amount</p>
              <p className={`font-bold text-base ${transaction.amount > 0 ? "text-emerald-600" : "text-foreground"}`}>
                {transaction.amount > 0 ? `+${formatCredit(transaction.amount)}` : formatCredit(transaction.amount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Date & Time</p>
              <p className="font-medium text-xs mt-1">{formatDate(transaction.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Balance Before</p>
              <p className="font-medium">{formatCredit(transaction.balanceBefore)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Balance After</p>
              <p className="font-semibold text-primary">{formatCredit(transaction.balanceAfter)}</p>
            </div>
          </div>

          {transaction.description && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Description</p>
              <p className="p-2.5 rounded border bg-background text-xs">{transaction.description}</p>
            </div>
          )}

          {transaction.usageDetail && (
            <div className="space-y-2 border-t pt-3">
              <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                AI Consumption Breakdown
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground block">Feature</span>
                  <span className="font-medium">{transaction.usageDetail.feature || "-"}</span>
                </div>
                <div className="p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground block">Model</span>
                  <span className="font-medium">{transaction.usageDetail.model || "-"}</span>
                </div>
                <div className="p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground block">Input Tokens</span>
                  <span className="font-mono">{formatToken(transaction.usageDetail.inputTokens || 0)}</span>
                </div>
                <div className="p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground block">Output Tokens</span>
                  <span className="font-mono">{formatToken(transaction.usageDetail.outputTokens || 0)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded bg-primary/5 border border-primary/20 text-xs font-semibold">
                <span>Total Tokens Consumed</span>
                <span className="font-mono">{formatToken(transaction.usageDetail.totalTokens || 0)} tokens</span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
