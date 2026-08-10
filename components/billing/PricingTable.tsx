"use client";

import { useState } from "react";
import { Info, Cpu, Pencil, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCredit, formatDate } from "@/lib/utils";
import { TokenPricing } from "@/lib/types";
import { toast } from "sonner";

interface PricingTableProps {
  pricings?: TokenPricing[];
  isLoading?: boolean;
  onSavePricing?: (data: {
    model: string;
    inputRate: number;
    outputRate: number;
    effectiveFrom: string;
  }) => Promise<void>;
  allowEdit?: boolean;
}

const DEFAULT_PRICING: TokenPricing[] = [
  {
    id: "p-gpt5-mini",
    model: "GPT-5 mini",
    inputRate: 2,
    outputRate: 5,
    effectiveFrom: new Date().toISOString(),
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

export function PricingTable({
  pricings = DEFAULT_PRICING,
  isLoading = false,
  onSavePricing,
  allowEdit = false,
}: PricingTableProps) {
  const activePricings = pricings.length > 0 ? pricings : DEFAULT_PRICING;

  const [editingPricing, setEditingPricing] = useState<TokenPricing | null>(null);
  const [inputRateInput, setInputRateInput] = useState("");
  const [outputRateInput, setOutputRateInput] = useState("");
  const [effectiveFromInput, setEffectiveFromInput] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenEdit = (pricing: TokenPricing) => {
    const inRate = pricing.inputRate ?? pricing.inputRatePer1k ?? 0;
    const outRate = pricing.outputRate ?? pricing.outputRatePer1k ?? 0;
    setEditingPricing(pricing);
    setInputRateInput(inRate.toString());
    setOutputRateInput(outRate.toString());
    setEffectiveFromInput(new Date().toISOString().split("T")[0]);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPricing) return;

    const inVal = parseFloat(inputRateInput);
    const outVal = parseFloat(outputRateInput);

    if (isNaN(inVal) || inVal < 0 || isNaN(outVal) || outVal < 0) {
      toast.error("Rates must be valid non-negative numbers");
      return;
    }

    setIsSubmitting(true);
    try {
      if (onSavePricing) {
        await onSavePricing({
          model: editingPricing.model,
          inputRate: inVal,
          outputRate: outVal,
          effectiveFrom: new Date(effectiveFromInput).toISOString(),
        });
      }
      toast.success(`Pricing rate for ${editingPricing.model} updated!`);
      setEditingPricing(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update pricing rate");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {activePricings.map((pricing) => {
          const inRate = pricing.inputRate ?? pricing.inputRatePer1k ?? 0;
          const outRate = pricing.outputRate ?? pricing.outputRatePer1k ?? 0;
          const isActive = pricing.status ? pricing.status === "ACTIVE" : (pricing.isActive ?? true);

          return (
            <Card key={pricing.id} className="relative border-2 overflow-hidden shadow-sm hover:shadow-md transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl font-bold">{pricing.model}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    {isActive && (
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        Active
                      </Badge>
                    )}
                    {allowEdit && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => handleOpenEdit(pricing)}
                        title="Edit Token Rate"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit Rate</span>
                      </Button>
                    )}
                  </div>
                </div>
                <CardDescription className="text-xs">
                  Effective from {formatDate(pricing.effectiveFrom)}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 border-t pt-3">
                <div className="flex justify-between items-center text-sm p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground font-medium">Input Rate</span>
                  <span className="font-bold text-primary">
                    {formatCredit(inRate)} <span className="text-xs font-normal text-muted-foreground">/ 1K tokens</span>
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground font-medium">Output Rate</span>
                  <span className="font-bold text-primary">
                    {formatCredit(outRate)} <span className="text-xs font-normal text-muted-foreground">/ 1K tokens</span>
                  </span>
                </div>

                {allowEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => handleOpenEdit(pricing)}
                  >
                    <Pencil className="mr-2 h-3.5 w-3.5" />
                    Edit Token Rate
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Rate Dialog */}
      <Dialog open={!!editingPricing} onOpenChange={(open) => !open && setEditingPricing(null)}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSaveEdit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Pencil className="h-5 w-5 text-primary" />
                Edit Token Rate for {editingPricing?.model}
              </DialogTitle>
              <DialogDescription>
                Update credit rates per 1,000 tokens. This will generate a new effective pricing version.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-model">Model Name</Label>
                <Input
                  id="edit-model"
                  value={editingPricing?.model || ""}
                  disabled
                  className="bg-muted font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-input-rate">Input Rate (Credits / 1K)</Label>
                  <Input
                    id="edit-input-rate"
                    type="number"
                    step="0.1"
                    min="0"
                    value={inputRateInput}
                    onChange={(e) => setInputRateInput(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-output-rate">Output Rate (Credits / 1K)</Label>
                  <Input
                    id="edit-output-rate"
                    type="number"
                    step="0.1"
                    min="0"
                    value={outputRateInput}
                    onChange={(e) => setOutputRateInput(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-effective">Effective Date</Label>
                <Input
                  id="edit-effective"
                  type="date"
                  value={effectiveFromInput}
                  onChange={(e) => setEffectiveFromInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => setEditingPricing(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Rate Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Explanation Banner */}
      <Card className="bg-muted/40 border border-primary/20">
        <CardHeader className="pb-2 flex flex-row items-center gap-3 space-y-0">
          <Info className="h-5 w-5 text-primary shrink-0" />
          <div>
            <CardTitle className="text-base font-semibold">How Token Billing Works</CardTitle>
            <CardDescription className="text-xs">
              Your AI usage is billed based on real token consumption. Input tokens and output tokens have separate transparent conversion rates.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-2 text-xs space-y-2">
          <div className="p-3 rounded-lg bg-background border space-y-1.5 font-mono text-muted-foreground">
            <p className="font-semibold text-foreground text-xs">Example Calculation (GPT-5 mini):</p>
            <p>1,200 Input Tokens = (1,200 / 1,000) × 2 Credits = 2.4 Credits</p>
            <p>400 Output Tokens = (400 / 1,000) × 5 Credits = 2.0 Credits</p>
            <div className="border-t pt-1.5 font-bold text-primary text-xs flex justify-between">
              <span>Total Request Cost:</span>
              <span>4.4 Credits (rounded to nearest backend ledger unit)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
