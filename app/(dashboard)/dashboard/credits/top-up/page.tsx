"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopUpForm } from "@/components/billing/TopUpForm";
import { getTopUpPackages, createTopUpOrder } from "@/lib/api-client";
import { TopUpPackage } from "@/lib/types";
import { toast } from "sonner";

export default function TopUpPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<TopUpPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      try {
        const pkgs = await getTopUpPackages();
        if (pkgs && pkgs.length > 0) setPackages(pkgs);
      } catch (err) {
        console.error("Failed to fetch top up packages:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handleConfirmOrder = async (selectedPkg: TopUpPackage) => {
    setIsSubmitting(true);
    try {
      const order = await createTopUpOrder({ creditAmount: selectedPkg.creditAmount });
      toast.success("Order created successfully!");
      router.push(`/dashboard/credits/top-up/${order.id}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to create top up order");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/credits">
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Top Up Credits</h1>
          <p className="text-muted-foreground">
            Select a credit package to recharge your wallet balance.
          </p>
        </div>
      </div>

      <TopUpForm
        packages={packages.length > 0 ? packages : undefined}
        onConfirmOrder={handleConfirmOrder}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
