"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { UsageSummary } from "@/components/billing/UsageSummary";
import { UsageTable } from "@/components/billing/UsageTable";
import { getTokenUsage, getUsageSummary, UsageSummaryData } from "@/lib/api-client";
import { TokenUsage } from "@/lib/types";

export default function TokenUsagePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const featureFilter = searchParams.get("feature") || "ALL";
  const modelFilter = searchParams.get("model") || "ALL";

  const [summary, setSummary] = useState<UsageSummaryData | null>(null);
  const [usageLogs, setUsageLogs] = useState<TokenUsage[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsage = async () => {
      setIsLoading(true);
      try {
        const [sumRes, logsRes] = await Promise.allSettled([
          getUsageSummary({
            feature: featureFilter === "ALL" ? undefined : featureFilter,
            model: modelFilter === "ALL" ? undefined : modelFilter,
          }),
          getTokenUsage({
            page,
            limit: 10,
            feature: featureFilter === "ALL" ? undefined : featureFilter,
            model: modelFilter === "ALL" ? undefined : modelFilter,
          }),
        ]);

        if (sumRes.status === "fulfilled") setSummary(sumRes.value);
        if (logsRes.status === "fulfilled") {
          setUsageLogs(logsRes.value?.data || []);
          setTotalPages(logsRes.value?.totalPages || 1);
        }
      } catch (err) {
        console.error("Failed to fetch token usage data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsage();
  }, [page, featureFilter, modelFilter]);

  const updateFilters = (newParams: { feature?: string; model?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newParams.page !== undefined) params.set("page", newParams.page.toString());
    if (newParams.feature !== undefined) {
      if (newParams.feature === "ALL") params.delete("feature");
      else params.set("feature", newParams.feature);
      params.set("page", "1");
    }
    if (newParams.model !== undefined) {
      if (newParams.model === "ALL") params.delete("model");
      else params.set("model", newParams.model);
      params.set("page", "1");
    }
    router.push(`/dashboard/credits/usage?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Token Usage</h1>
        <p className="text-muted-foreground">
          Monitor your AI token consumption and corresponding credit expenses across features.
        </p>
      </div>

      <UsageSummary summary={summary} isLoading={isLoading} />

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Usage Audit Logs</CardTitle>
            <CardDescription>Detailed token breakdown per request</CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={featureFilter} onValueChange={(val) => updateFilters({ feature: val })}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Features" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Features</SelectItem>
                <SelectItem value="AI Chatbot">AI Chatbot</SelectItem>
                <SelectItem value="Quiz Generator">Quiz Generator</SelectItem>
                <SelectItem value="Summarizer">Summarizer</SelectItem>
              </SelectContent>
            </Select>

            <Select value={modelFilter} onValueChange={(val) => updateFilters({ model: val })}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Models" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Models</SelectItem>
                <SelectItem value="GPT-5 mini">GPT-5 mini</SelectItem>
                <SelectItem value="GPT-4o">GPT-4o</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <UsageTable usageLogs={usageLogs} isLoading={isLoading} />

          {/* Pagination */}
          <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateFilters({ page: page - 1 })}
                disabled={page <= 1 || isLoading}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateFilters({ page: page + 1 })}
                disabled={page >= totalPages || isLoading}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
