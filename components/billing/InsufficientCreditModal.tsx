"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCredit } from "@/lib/utils";

interface InsufficientCreditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentBalance?: number;
  requiredCredits?: number;
}

export function InsufficientCreditModal({
  open,
  onOpenChange,
  currentBalance = 0,
  requiredCredits = 0,
}: InsufficientCreditModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-col items-center text-center pt-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 mb-2">
            <AlertCircle className="h-6 w-6" />
          </div>
          <DialogTitle className="text-xl font-bold">Not Enough Credits</DialogTitle>
          <DialogDescription className="mt-1 text-sm">
            {requiredCredits > 0 ? (
              <>
                You currently have <span className="font-semibold text-foreground">{formatCredit(currentBalance)}</span>, but this request requires <span className="font-semibold text-amber-600">{formatCredit(requiredCredits)}</span>.
              </>
            ) : (
              <>
                Your credit balance is insufficient to complete this operation. Please top up your wallet to continue using Splace AI features.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button asChild onClick={() => onOpenChange(false)}>
            <Link href="/dashboard/credits/top-up">
              Top Up Credits
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
