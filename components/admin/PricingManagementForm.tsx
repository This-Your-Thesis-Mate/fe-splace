"use client";

import { useState } from "react";
import { Plus, Tag, Calendar, Check, History, Trash2, PowerOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCredit, formatDate } from "@/lib/utils";
import { TokenPricing } from "@/lib/types";
import { toast } from "sonner";

interface PricingManagementFormProps {
  pricings?: TokenPricing[];
  onSubmitNewPricing: (data: {
    model: string;
    inputRatePer1k: number;
    outputRatePer1k: number;
    effectiveFrom: string;
  }) => Promise<void>;
  onDeletePricing?: (id: string | number) => Promise<void>;
  onDeactivatePricing?: (id: string | number) => Promise<void>;
  isSubmitting?: boolean;
}

export function PricingManagementForm({
  pricings = [],
  onSubmitNewPricing,
  onDeletePricing,
  onDeactivatePricing,
  isSubmitting = false,
}: PricingManagementFormProps) {
  const [openModal, setOpenModal] = useState(false);
  const [model, setModel] = useState("GPT-5 mini");
  const [inputRate, setInputRate] = useState("2");
  const [outputRate, setOutputRate] = useState("5");
  const [effectiveFrom, setEffectiveFrom] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const handleDelete = async (id: string | number) => {
    if (!onDeletePricing) return;
    if (!confirm("Are you sure you want to delete this pricing record?")) return;

    setDeletingId(id);
    try {
      await onDeletePricing(id);
      toast.success("Pricing record deleted successfully!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete pricing record");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeactivate = async (id: string | number) => {
    if (!onDeactivatePricing) return;
    if (!confirm("Are you sure you want to deactivate this pricing record?")) return;

    try {
      await onDeactivatePricing(id);
      toast.success("Pricing record deactivated!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to deactivate pricing record");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const inRateNum = parseFloat(inputRate);
    const outRateNum = parseFloat(outputRate);

    if (!model) {
      toast.error("Model name is required");
      return;
    }
    if (isNaN(inRateNum) || inRateNum < 0 || isNaN(outRateNum) || outRateNum < 0) {
      toast.error("Rates must be non-negative numbers");
      return;
    }

    try {
      await onSubmitNewPricing({
        model,
        inputRatePer1k: inRateNum,
        outputRatePer1k: outRateNum,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
      });
      toast.success("New token pricing version created!");
      setOpenModal(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to create pricing version");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">Active & Historic Rates</h2>
          <p className="text-xs text-muted-foreground">
            Historic pricing versions remain immutable for past transaction ledger auditability.
          </p>
        </div>
        <Dialog open={openModal} onOpenChange={setOpenModal}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Pricing Version
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Set New Token Pricing</DialogTitle>
                <DialogDescription>
                  Define credit consumption rates per 1,000 tokens for AI models.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="model">Model Name</Label>
                  <Input
                    id="model"
                    placeholder="e.g. GPT-5 mini"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="inputRate">Input Rate / 1K Tokens</Label>
                    <Input
                      id="inputRate"
                      type="number"
                      step="0.1"
                      min="0"
                      value={inputRate}
                      onChange={(e) => setInputRate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="outputRate">Output Rate / 1K Tokens</Label>
                    <Input
                      id="outputRate"
                      type="number"
                      step="0.1"
                      min="0"
                      value={outputRate}
                      onChange={(e) => setOutputRate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="effectiveFrom">Effective Date</Label>
                  <Input
                    id="effectiveFrom"
                    type="date"
                    value={effectiveFrom}
                    onChange={(e) => setEffectiveFrom(e.target.value)}
                    required
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpenModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Pricing Version"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Model</TableHead>
              <TableHead>Input Rate / 1K</TableHead>
              <TableHead>Output Rate / 1K</TableHead>
              <TableHead>Effective From</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pricings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground text-sm">
                  No pricing records found. Create the first model pricing version.
                </TableCell>
              </TableRow>
            ) : (
              pricings.map((p) => {
                const inRate = p.inputRate ?? p.inputRatePer1k ?? 0;
                const outRate = p.outputRate ?? p.outputRatePer1k ?? 0;
                const isActive = p.status ? p.status === "ACTIVE" : (p.isActive ?? true);

                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-bold text-sm">{p.model}</TableCell>
                    <TableCell className="font-semibold text-xs text-primary">
                      {formatCredit(inRate)}
                    </TableCell>
                    <TableCell className="font-semibold text-xs text-primary">
                      {formatCredit(outRate)}
                    </TableCell>
                    <TableCell className="text-xs">{formatDate(p.effectiveFrom)}</TableCell>
                    <TableCell>
                      {isActive ? (
                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">
                          Inactive (Historic)
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setModel(p.model);
                            setInputRate(inRate.toString());
                            setOutputRate(outRate.toString());
                            setEffectiveFrom(new Date().toISOString().split("T")[0]);
                            setOpenModal(true);
                          }}
                        >
                          Edit Rate
                        </Button>

                        {isActive && onDeactivatePricing && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                            onClick={() => handleDeactivate(p.id)}
                            title="Deactivate Pricing"
                          >
                            <PowerOff className="h-3.5 w-3.5 mr-1" />
                            Deactivate
                          </Button>
                        )}

                        {onDeletePricing && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            disabled={deletingId === p.id}
                            onClick={() => handleDelete(p.id)}
                            title="Delete Pricing"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
