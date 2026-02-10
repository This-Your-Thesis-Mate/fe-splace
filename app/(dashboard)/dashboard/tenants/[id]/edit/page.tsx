"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Save,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  addFeatureToSubscription,
  getAllFeatures,
  getTenantById,
  removeFeatureFromSubscription,
  updateSubscriptionStatus,
  updateTenant,
} from "@/lib/api-client";
import { type Feature, type Tenant } from "@/lib/types";

const statusOptions = [
  {
    value: "ACTIVE",
    label: "Aktif",
    icon: CheckCircle2,
    color: "text-green-600",
  },
  {
    value: "INACTIVE",
    label: "Tidak Aktif",
    icon: XCircle,
    color: "text-gray-600",
  },
  {
    value: "SUSPENDED",
    label: "Ditangguhkan",
    icon: AlertCircle,
    color: "text-red-600",
  },
  {
    value: "CANCELLED",
    label: "Dibatalkan",
    icon: XCircle,
    color: "text-gray-600",
  },
] as const;

export default function EditTenantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [allFeatures, setAllFeatures] = useState<Feature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [status, setStatus] = useState<
    "ACTIVE" | "INACTIVE" | "SUSPENDED" | "CANCELLED"
  >("ACTIVE");
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<Set<string>>(
    new Set(),
  );

  // Track original values for comparison
  const [originalName, setOriginalName] = useState("");
  const [originalStatus, setOriginalStatus] = useState<
    "ACTIVE" | "INACTIVE" | "SUSPENDED" | "CANCELLED"
  >("ACTIVE");
  const [originalFeatureIds, setOriginalFeatureIds] = useState<Set<string>>(
    new Set(),
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [tenantData, featuresData] = await Promise.all([
          getTenantById(id),
          getAllFeatures(),
        ]);

        setTenant(tenantData);
        setAllFeatures(featuresData);

        // Set form state
        setName(tenantData.name);
        setOriginalName(tenantData.name);

        setStatus(tenantData.subscription.status);
        setOriginalStatus(tenantData.subscription.status);

        const featureIds = new Set<string>(
          tenantData.subscription.features.map((f: Feature) => f.id),
        );
        setSelectedFeatureIds(featureIds);
        setOriginalFeatureIds(new Set<string>(featureIds));
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Gagal memuat data tenant");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleFeatureToggle = (featureId: string, checked: boolean) => {
    setSelectedFeatureIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(featureId);
      } else {
        next.delete(featureId);
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!tenant) return;

    try {
      setIsSaving(true);
      setError(null);
      setSuccess(null);

      const updates: string[] = [];

      // Update tenant name if changed
      if (name !== originalName) {
        await updateTenant(id, { name });
        updates.push("nama tenant");
      }

      // Update subscription status if changed
      if (status !== originalStatus) {
        await updateSubscriptionStatus(id, status);
        updates.push("status langganan");
      }

      // Handle feature changes
      const featuresToAdd = [...selectedFeatureIds].filter(
        (fId) => !originalFeatureIds.has(fId),
      );
      const featuresToRemove = [...originalFeatureIds].filter(
        (fId) => !selectedFeatureIds.has(fId),
      );

      // Add new features
      for (const featureId of featuresToAdd) {
        await addFeatureToSubscription(id, featureId);
      }

      // Remove features
      for (const featureId of featuresToRemove) {
        await removeFeatureFromSubscription(id, featureId);
      }

      if (featuresToAdd.length > 0 || featuresToRemove.length > 0) {
        updates.push("fitur");
      }

      if (updates.length > 0) {
        setSuccess(`Berhasil memperbarui ${updates.join(", ")}`);
        // Update original values
        setOriginalName(name);
        setOriginalStatus(status);
        setOriginalFeatureIds(new Set(selectedFeatureIds));
      } else {
        setSuccess("Tidak ada perubahan untuk disimpan");
      }

      // Redirect after short delay
      setTimeout(() => {
        router.push(`/dashboard/tenants/${id}`);
      }, 1500);
    } catch (err) {
      console.error("Failed to save:", err);
      setError("Gagal menyimpan perubahan. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges =
    name !== originalName ||
    status !== originalStatus ||
    [...selectedFeatureIds].sort().join(",") !==
      [...originalFeatureIds].sort().join(",");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/tenants">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Tenant tidak ditemukan</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/dashboard/tenants/${id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Edit Tenant</h1>
          <p className="text-muted-foreground">
            Ubah pengaturan tenant dan fitur yang digunakan
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Tenant Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Informasi Tenant
          </CardTitle>
          <CardDescription>Ubah nama dan status tenant</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nama Tenant</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama tenant"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status Langganan</Label>
            <Select
              value={status}
              onValueChange={(value) =>
                setStatus(
                  value as "ACTIVE" | "INACTIVE" | "SUSPENDED" | "CANCELLED",
                )
              }
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${opt.color}`} />
                        {opt.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle>Fitur</CardTitle>
          <CardDescription>
            Pilih fitur yang ingin diaktifkan untuk tenant ini
          </CardDescription>
        </CardHeader>
        <CardContent>
          {allFeatures.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Tidak ada fitur tersedia
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {allFeatures.map((feature) => {
                const isSelected = selectedFeatureIds.has(feature.id);
                return (
                  <div
                    key={feature.id}
                    className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <Checkbox
                      id={`feature-${feature.id}`}
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        handleFeatureToggle(feature.id, checked === true)
                      }
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={`feature-${feature.id}`}
                        className="font-medium cursor-pointer"
                      >
                        {feature.name}
                      </label>
                      {feature.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {feature.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              <strong>{selectedFeatureIds.size}</strong> dari{" "}
              <strong>{allFeatures.length}</strong> fitur dipilih
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/tenants/${id}`}>Batal</Link>
        </Button>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="secondary">Ada perubahan yang belum disimpan</Badge>
          )}
          <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Simpan Perubahan
          </Button>
        </div>
      </div>
    </div>
  );
}
