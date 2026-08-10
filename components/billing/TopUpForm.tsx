"use client";

import { useState } from "react";
import { Check, Sparkles, CreditCard, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCredit, formatCurrency } from "@/lib/utils";
import { TopUpPackage } from "@/lib/types";

const DEFAULT_PACKAGES: TopUpPackage[] = [
  { id: "pkg-50", creditAmount: 500, price: 50000, currency: "IDR" },
  { id: "pkg-100", creditAmount: 1000, price: 100000, currency: "IDR" },
  { id: "pkg-250", creditAmount: 2500, price: 250000, currency: "IDR" },
  { id: "pkg-500", creditAmount: 5000, price: 500000, currency: "IDR" },
];

interface TopUpFormProps {
  packages?: TopUpPackage[];
  onConfirmOrder: (pkg: TopUpPackage) => Promise<void>;
  isSubmitting?: boolean;
}

export function TopUpForm({
  packages = DEFAULT_PACKAGES,
  onConfirmOrder,
  isSubmitting = false,
}: TopUpFormProps) {
  const [selectedPkg, setSelectedPkg] = useState<TopUpPackage>(packages[1] || packages[0]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleSelect = (pkg: TopUpPackage) => {
    setSelectedPkg(pkg);
  };

  const handleProceed = () => {
    setShowConfirmModal(true);
  };

  const handleConfirm = async () => {
    try {
      await onConfirmOrder(selectedPkg);
      setShowConfirmModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {packages.map((pkg) => {
          const isSelected = selectedPkg.id === pkg.id;
          const isPopular = pkg.creditAmount === 1000;

          return (
            <Card
              key={pkg.id}
              onClick={() => handleSelect(pkg)}
              className={`relative cursor-pointer transition-all hover:border-primary/50 ${
                isSelected
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-md"
                  : "border-border"
              }`}
            >
              {isPopular && (
                <Badge className="absolute -top-2.5 right-4 bg-primary text-primary-foreground font-medium text-xs">
                  <Sparkles className="mr-1 h-3 w-3" /> Most Popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-xl font-bold">
                  {formatCredit(pkg.creditAmount)}
                </CardTitle>
                <CardDescription>
                  {formatCurrency(pkg.price, pkg.currency)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 text-foreground font-medium">
                  <Check className="h-4 w-4 text-emerald-500" />
                  Instant credit activation
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-500" />
                  Valid for all AI models & features
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant={isSelected ? "default" : "outline"}
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(pkg);
                    handleProceed();
                  }}
                >
                  Select Package
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end pt-4">
        <Button size="lg" onClick={handleProceed} className="px-8">
          Continue to Order Review
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Confirmation Order Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Top Up Order</DialogTitle>
            <DialogDescription>
              Please review your credit purchase order before proceeding to payment gateway.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-lg border p-4 space-y-3 bg-muted/40 my-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Credit Amount</span>
              <span className="font-bold text-base">{formatCredit(selectedPkg.creditAmount)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Unit Price</span>
              <span>{formatCurrency(selectedPkg.price, selectedPkg.currency)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between items-center text-base font-bold">
              <span>Total Payment</span>
              <span className="text-primary">{formatCurrency(selectedPkg.price, selectedPkg.currency)}</span>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowConfirmModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={isSubmitting}>
              {isSubmitting ? "Creating Order..." : "Proceed to Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
