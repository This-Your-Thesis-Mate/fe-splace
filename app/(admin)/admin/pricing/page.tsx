"use client";

import { useEffect, useState } from "react";
import { PricingManagementForm } from "@/components/admin/PricingManagementForm";
import {
  getPricingHistory,
  createTokenPricing,
  deleteTokenPricing,
  deactivateTokenPricing,
} from "@/lib/api-client";
import { TokenPricing } from "@/lib/types";

export default function AdminPricingPage() {
  const [pricings, setPricings] = useState<TokenPricing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPricing = async () => {
    setIsLoading(true);
    try {
      const data = await getPricingHistory();
      if (data) setPricings(data);
    } catch (err) {
      console.error("Failed to fetch pricing history:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPricing();
  }, []);

  const handleCreatePricing = async (data: {
    model: string;
    inputRatePer1k: number;
    outputRatePer1k: number;
    effectiveFrom: string;
  }) => {
    setIsSubmitting(true);
    try {
      await createTokenPricing(data);
      await fetchPricing();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePricing = async (id: string | number) => {
    await deleteTokenPricing(id);
    await fetchPricing();
  };

  const handleDeactivatePricing = async (id: string | number) => {
    await deactivateTokenPricing(id);
    await fetchPricing();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Token Pricing Management</h1>
        <p className="text-muted-foreground">
          Configure model conversion rates per 1,000 AI tokens for all tenant billing.
        </p>
      </div>

      <PricingManagementForm
        pricings={pricings}
        onSubmitNewPricing={handleCreatePricing}
        onDeletePricing={handleDeletePricing}
        onDeactivatePricing={handleDeactivatePricing}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
