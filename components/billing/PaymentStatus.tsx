"use client";

import Link from "next/link";
import { CheckCircle2, Clock, XCircle, AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCredit, formatCurrency, formatDate } from "@/lib/utils";
import { TopUpOrder } from "@/lib/types";

interface PaymentStatusProps {
  order: TopUpOrder;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function PaymentStatus({ order, onRefresh, isRefreshing = false }: PaymentStatusProps) {
  const renderStatusIcon = () => {
    switch (order.status) {
      case "SUCCESS":
        return <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce" />;
      case "PENDING":
        return <Clock className="h-16 w-16 text-amber-500 animate-pulse" />;
      case "FAILED":
        return <XCircle className="h-16 w-16 text-destructive" />;
      case "EXPIRED":
        return <AlertCircle className="h-16 w-16 text-muted-foreground" />;
      default:
        return <Clock className="h-16 w-16 text-primary" />;
    }
  };

  const getStatusTitle = () => {
    switch (order.status) {
      case "SUCCESS":
        return "Payment Successful!";
      case "PENDING":
        return "Payment Pending";
      case "FAILED":
        return "Payment Failed";
      case "EXPIRED":
        return "Payment Session Expired";
      default:
        return "Payment Order";
    }
  };

  const getStatusDescription = () => {
    switch (order.status) {
      case "SUCCESS":
        return `${formatCredit(order.creditAmount)} have been successfully credited to your wallet balance.`;
      case "PENDING":
        return "We are awaiting payment confirmation from your payment provider. Credits will be updated automatically once confirmed.";
      case "FAILED":
        return "Your transaction could not be processed. No credits were deducted.";
      case "EXPIRED":
        return "This payment session has timed out. Please initiate a new top-up order.";
      default:
        return "";
    }
  };

  return (
    <Card className="max-w-xl mx-auto text-center border shadow-md">
      <CardHeader className="pt-8 pb-4 flex flex-col items-center">
        {renderStatusIcon()}
        <CardTitle className="text-2xl font-bold mt-4">{getStatusTitle()}</CardTitle>
        <p className="text-sm text-muted-foreground max-w-md mx-auto mt-2">
          {getStatusDescription()}
        </p>
      </CardHeader>

      <CardContent className="space-y-4 text-left border-t border-b py-4 my-2 bg-muted/20">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Order ID</span>
          <span className="font-mono font-medium">{order.id}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Credits Purchased</span>
          <span className="font-semibold">{formatCredit(order.creditAmount)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Total Amount</span>
          <span className="font-semibold text-primary">{formatCurrency(order.amount, order.currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Date Created</span>
          <span>{formatDate(order.createdAt)}</span>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
        {order.status === "PENDING" && (
          <>
            {onRefresh && (
              <Button variant="outline" onClick={onRefresh} disabled={isRefreshing}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh Status
              </Button>
            )}
            {order.paymentUrl && (
              <Button asChild>
                <a href={order.paymentUrl} target="_blank" rel="noopener noreferrer">
                  Complete Payment
                </a>
              </Button>
            )}
          </>
        )}

        {(order.status === "FAILED" || order.status === "EXPIRED") && (
          <Button asChild>
            <Link href="/dashboard/credits/top-up">Try Top Up Again</Link>
          </Button>
        )}

        {order.status === "SUCCESS" && (
          <Button asChild>
            <Link href="/dashboard/credits">Go to Credits Wallet</Link>
          </Button>
        )}

        <Button variant="ghost" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
