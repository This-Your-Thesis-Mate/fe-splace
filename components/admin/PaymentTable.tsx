"use client";

import { CreditCard } from "lucide-react";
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
import { formatCredit, formatCurrency, formatDate } from "@/lib/utils";
import { TopUpOrder } from "@/lib/types";

interface PaymentTableProps {
  orders?: TopUpOrder[];
  isLoading?: boolean;
}

export function PaymentTable({ orders = [], isLoading = false }: PaymentTableProps) {
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "PENDING":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "FAILED":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "EXPIRED":
        return "bg-secondary text-secondary-foreground";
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

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center bg-muted/20">
        <CreditCard className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-base font-semibold">No payment orders</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Top-up payment orders across all tenants will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Order ID</TableHead>
            <TableHead>Tenant</TableHead>
            <TableHead className="text-right">Credits</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs font-semibold">
                {order.id}
              </TableCell>
              <TableCell className="font-medium text-sm">
                {order.tenantName || order.tenantId}
              </TableCell>
              <TableCell className="text-right font-medium text-xs">
                {formatCredit(order.creditAmount)}
              </TableCell>
              <TableCell className="text-right font-bold text-xs text-emerald-600">
                {formatCurrency(order.amount, order.currency)}
              </TableCell>
              <TableCell className="text-xs uppercase font-mono">
                {order.paymentMethod || "VA / QRIS"}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={`font-semibold ${getBadgeVariant(order.status)}`}>
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell className="font-medium whitespace-nowrap text-xs">
                {formatDate(order.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
