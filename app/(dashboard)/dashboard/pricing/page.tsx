"use client";

import { useEffect, useState } from "react";
import { PricingTable } from "@/components/billing/PricingTable";
import { getTokenPricing } from "@/lib/api-client";
import { TokenPricing } from "@/lib/types";

export default function TenantPricingPage() {
  const [pricings, setPricings] = useState<TokenPricing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPricing = async () => {
    setIsLoading(true);
    try {
      const data = await getTokenPricing();
      if (data && data.length > 0) setPricings(data);
    } catch (err) {
      console.error("Failed to fetch token pricing:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPricing();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Token Pricing</h1>
        <p className="text-muted-foreground">
          Transparent, pay-as-you-go credit conversion rates per 1,000 AI model tokens.
        </p>
      </div>

      <PricingTable
        pricings={pricings}
        isLoading={isLoading}
        allowEdit={false}
      />
    </div>
  );
}
