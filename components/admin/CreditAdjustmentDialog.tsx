"use client";

import { useState } from "react";
import { PlusCircle, MinusCircle, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCredit } from "@/lib/utils";
import { CreditAdjustmentPayload } from "@/lib/types";
import { toast } from "sonner";

interface CreditAdjustmentDialogProps {
  tenantId: string;
  tenantName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmAdjustment: (payload: CreditAdjustmentPayload) => Promise<void>;
}

export function CreditAdjustmentDialog({
  tenantId,
  tenantName,
  open,
  onOpenChange,
  onConfirmAdjustment,
}: CreditAdjustmentDialogProps) {
  const [type, setType] = useState<"ADD" | "DEDUCT">("ADD");
  const [amount, setAmount] = useState("500");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const parsedAmount = parseInt(amount, 10);

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid positive credit amount");
      return;
    }
    if (!reason.trim()) {
      toast.error("Reason is mandatory for audit trail");
      return;
    }
    setShowConfirm(true);
  };

  const handleExecuteAdjustment = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmAdjustment({
        tenantId,
        type,
        amount: parsedAmount,
        reason: reason.trim(),
      });
      toast.success("Credit adjustment completed successfully");
      setShowConfirm(false);
      onOpenChange(false);
      setReason("");
    } catch (err: any) {
      toast.error(err?.message || "Credit adjustment failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Admin Credit Adjustment</DialogTitle>
          <DialogDescription>
            Manually add or deduct credit balance for <span className="font-semibold text-foreground">{tenantName || tenantId}</span>.
          </DialogDescription>
        </DialogHeader>

        {!showConfirm ? (
          <form onSubmit={handleSubmitForm} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Adjustment Type</Label>
              <RadioGroup
                value={type}
                onValueChange={(val) => setType(val as "ADD" | "DEDUCT")}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem value="ADD" id="type-add" className="peer sr-only" />
                  <Label
                    htmlFor="type-add"
                    className="flex items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-500/10 [&:has([data-state=checked])]:border-emerald-500 cursor-pointer font-semibold text-xs"
                  >
                    <PlusCircle className="h-4 w-4 text-emerald-600" />
                    Add Credit
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="DEDUCT" id="type-deduct" className="peer sr-only" />
                  <Label
                    htmlFor="type-deduct"
                    className="flex items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-destructive peer-data-[state=checked]:bg-destructive/10 [&:has([data-state=checked])]:border-destructive cursor-pointer font-semibold text-xs"
                  >
                    <MinusCircle className="h-4 w-4 text-destructive" />
                    Deduct Credit
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adj-amount">Amount (Credits)</Label>
              <Input
                id="adj-amount"
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adj-reason">Reason (Mandatory)</Label>
              <Textarea
                id="adj-reason"
                placeholder="e.g. Service compensation / SLA credit refund"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                rows={3}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Review Adjustment</Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Confirm Balance Modification</p>
                <p className="mt-1">
                  You are about to {type === "ADD" ? "add" : "deduct"}{" "}
                  <span className="font-bold">{formatCredit(parsedAmount)}</span> {type === "ADD" ? "to" : "from"}{" "}
                  <span className="font-bold">{tenantName || tenantId}</span>.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-md bg-muted/40 border text-xs space-y-1">
              <p><span className="text-muted-foreground">Reason:</span> {reason}</p>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={isSubmitting}>
                Back
              </Button>
              <Button
                variant={type === "DEDUCT" ? "destructive" : "default"}
                onClick={handleExecuteAdjustment}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Executing..." : "Confirm Adjustment"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
