"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  Key,
  Wallet,
  Settings,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Copy,
  RotateCw,
  Ban,
  PlayCircle,
  Loader2,
  AlertTriangle,
  Plus,
  History,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { addWalletQuota, getAllFeatures, getApiKey, getTenantById, reactivateApiKey, revokeApiKey, rotateApiKey } from "@/lib/api-client"
import { type Feature, type Tenant } from "@/lib/types"

// Quota packages
const quotaPackages = [
  { id: "pkg-1", tokens: 1000, price: 50000 },
  { id: "pkg-2", tokens: 5000, price: 200000 },
  { id: "pkg-3", tokens: 10000, price: 350000 },
  { id: "pkg-4", tokens: 50000, price: 1500000 },
]


const statusConfig = {
  ACTIVE: { label: "Aktif", variant: "default" as const, icon: CheckCircle2, color: "text-green-600" },
  INACTIVE: { label: "Tidak Aktif", variant: "secondary" as const, icon: XCircle, color: "text-gray-600" },
  SUSPENDED: { label: "Ditangguhkan", variant: "destructive" as const, icon: AlertCircle, color: "text-red-600" },
  CANCELLED: { label: "Dibatalkan", variant: "outline" as const, icon: XCircle, color: "text-gray-600" },
}

export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [isLoadingTenant, setIsLoadingTenant] = useState(true)

  const [isRotating, setIsRotating] = useState(false)
  const [newApiKey, setNewApiKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [apiKeyActive, setApiKeyActive] = useState(false)
  const [totalFeatures, setTotalFeatures] = useState(0)
  
  // Wallet state
  const [walletBalance, setWalletBalance] = useState(0)
  const [selectedPackage, setSelectedPackage] = useState<string>("")
  const [customAmount, setCustomAmount] = useState<string>("")
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false)
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingTenant(true)
        const [tenantData, features] = await Promise.all([
          getTenantById(id),
          getAllFeatures(),
        ])

        setTenant(tenantData)
        setWalletBalance(tenantData?.wallet?.quota ?? 0)
        setTotalFeatures(features.length)

        const apiKey = await getApiKey(id).catch(() => null)
        setApiKeyActive(apiKey?.isActive ?? false)
      } catch (error) {
        console.error("Failed to fetch tenant detail:", error)
        setTenant(null)
      } finally {
        setIsLoadingTenant(false)
      }
    }

    fetchData()
  }, [id])

  if (!tenant && isLoadingTenant) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/tenants">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Memuat tenant...</h1>
        </div>
      </div>
    )
  }

  if (!tenant) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/tenants">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Tenant tidak ditemukan</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">Tenant tidak ditemukan</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tenant yang Anda cari tidak ada atau sudah dihapus
            </p>
            <Button className="mt-4" asChild>
              <Link href="/dashboard/tenants">Kembali ke Daftar Tenant</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const status = statusConfig[tenant.subscription.status]
  const StatusIcon = status.icon

  const handleRotateKey = async () => {
    if (!tenant) return
    try {
      setIsRotating(true)
      const result = await rotateApiKey(tenant.id)
      setNewApiKey(result.newApiKey)
      setApiKeyActive(true)
    } catch (error) {
      console.error("Failed to rotate API key:", error)
    } finally {
      setIsRotating(false)
    }
  }

  const handleToggleApiKey = async () => {
    if (!tenant) return
    try {
      setIsToggling(true)
      if (apiKeyActive) {
        await revokeApiKey(tenant.id)
        setApiKeyActive(false)
      } else {
        await reactivateApiKey(tenant.id)
        setApiKeyActive(true)
      }
    } catch (error) {
      console.error("Failed to toggle API key:", error)
    } finally {
      setIsToggling(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePurchaseQuota = async () => {
    if (!tenant) return
    try {
      setIsPurchasing(true)
      const tokensToAdd = selectedPackage
        ? quotaPackages.find((p) => p.id === selectedPackage)?.tokens ?? 0
        : Number.parseInt(customAmount) || 0

      const result = await addWalletQuota(tenant.id, tokensToAdd)
      const newQuota = (result as { quota?: number })?.quota
      setWalletBalance(newQuota ?? walletBalance + tokensToAdd)
      setPurchaseSuccess(`Berhasil menambahkan ${tokensToAdd.toLocaleString()} token ke wallet`)

      setSelectedPackage("")
      setCustomAmount("")
      setPurchaseDialogOpen(false)

      setTimeout(() => setPurchaseSuccess(null), 3000)
    } catch (error) {
      console.error("Failed to add quota:", error)
    } finally {
      setIsPurchasing(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const maxQuota = 50000
  const quotaPercentage = (walletBalance / maxQuota) * 100
  const isLowQuota = walletBalance < 500

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/tenants">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{tenant.name}</h1>
            <Badge variant={status.variant} className="gap-1">
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">{tenant.schema}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/tenants/${tenant.id}/edit`}>
            <Settings className="mr-2 h-4 w-4" />
            Edit
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <StatusIcon className={`h-4 w-4 ${status.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status.label}</div>
            <p className="text-xs text-muted-foreground">Subscription status</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Fitur Aktif</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenant.subscription.features.length}</div>
            <p className="text-xs text-muted-foreground">dari {totalFeatures} fitur tersedia</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quota Wallet</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${isLowQuota ? "text-amber-600" : ""}`}>
              {walletBalance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">token tersedia</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="features" className="space-y-4">
        <TabsList>
          <TabsTrigger value="features">Fitur</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="apikey">API Key</TabsTrigger>
          <TabsTrigger value="info">Informasi</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fitur Aktif</CardTitle>
              <CardDescription>Fitur yang aktif untuk tenant ini</CardDescription>
            </CardHeader>
            <CardContent>
              {tenant.subscription.features.length === 0 ? (
                <div className="text-center py-8">
                  <Settings className="mx-auto h-8 w-8 text-muted-foreground/50" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Tidak ada fitur yang aktif
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {tenant.subscription.features.map((feature) => (
                    <div
                      key={feature.id}
                      className="flex items-start gap-3 rounded-lg border p-4"
                    >
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-medium">{feature.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wallet Tab */}
        <TabsContent value="wallet" className="space-y-4">
          {purchaseSuccess && (
            <Alert className="border-green-200 bg-green-50 text-green-900">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle>Berhasil!</AlertTitle>
              <AlertDescription className="text-green-800">{purchaseSuccess}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Saldo Wallet</CardTitle>
                  <CardDescription>Quota token tersedia untuk tenant ini</CardDescription>
                </div>
                <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Beli Quota
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Beli Quota Token</DialogTitle>
                      <DialogDescription>
                        Pilih paket atau masukkan jumlah custom untuk tenant {tenant.name}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Pilih Paket</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {quotaPackages.map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() => {
                                setSelectedPackage(pkg.id)
                                setCustomAmount("")
                              }}
                              className={`rounded-lg border p-3 text-left transition-colors ${
                                selectedPackage === pkg.id
                                  ? "border-primary bg-primary/5"
                                  : "hover:bg-muted/50"
                              }`}
                            >
                              <p className="font-medium">{pkg.tokens.toLocaleString()} Token</p>
                              <p className="text-sm text-muted-foreground">{formatCurrency(pkg.price)}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="customAmount">Atau jumlah custom</Label>
                        <Input
                          id="customAmount"
                          type="number"
                          placeholder="Masukkan jumlah token"
                          value={customAmount}
                          onChange={(e) => {
                            setCustomAmount(e.target.value)
                            setSelectedPackage("")
                          }}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setPurchaseDialogOpen(false)}>
                        Batal
                      </Button>
                      <Button
                        onClick={handlePurchaseQuota}
                        disabled={isPurchasing || (!selectedPackage && !customAmount)}
                      >
                        {isPurchasing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isPurchasing ? "Memproses..." : "Beli Sekarang"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-4">
                <span className={`text-4xl font-bold ${isLowQuota ? "text-amber-600" : ""}`}>
                  {walletBalance.toLocaleString()}
                </span>
                <span className="text-muted-foreground">token</span>
              </div>
              <Progress
                value={quotaPercentage}
                className={isLowQuota ? "[&>div]:bg-amber-500" : ""}
              />
              <p className="mt-2 text-sm text-muted-foreground">
                {quotaPercentage.toFixed(1)}% dari kapasitas maksimum
              </p>
              {isLowQuota && walletBalance > 0 && (
                <p className="mt-2 text-sm text-amber-600">
                  Quota hampir habis. Pertimbangkan untuk menambah quota.
                </p>
              )}
              {walletBalance === 0 && (
                <p className="mt-2 text-sm text-red-600">
                  Quota habis. Tambah quota untuk melanjutkan penggunaan.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Riwayat Transaksi
              </CardTitle>
              <CardDescription>Transaksi wallet untuk tenant ini</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6 text-sm text-muted-foreground">
                Riwayat transaksi belum tersedia.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apikey" className="space-y-4">
          {newApiKey && (
            <Alert variant="destructive" className="border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>API Key Baru!</AlertTitle>
              <AlertDescription className="text-amber-800">
                API key baru hanya ditampilkan SEKALI INI SAJA. Pastikan Anda menyimpannya.
              </AlertDescription>
            </Alert>
          )}

          {newApiKey && (
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="text-green-800">API Key Baru</CardTitle>
                <CardDescription className="text-green-700">
                  Simpan API key ini dengan aman
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded-lg bg-background border px-4 py-3 font-mono text-sm break-all">
                    {newApiKey}
                  </code>
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(newApiKey)}>
                    {copied ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Manajemen API Key</CardTitle>
              <CardDescription>Kelola API key untuk tenant ini</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${apiKeyActive ? "bg-green-100" : "bg-gray-100"}`}>
                    <Key className={`h-5 w-5 ${apiKeyActive ? "text-green-600" : "text-gray-400"}`} />
                  </div>
                  <div>
                    <p className="font-medium">Status API Key</p>
                    <p className="text-sm text-muted-foreground">
                      {apiKeyActive ? "API key sedang aktif" : "API key tidak aktif"}
                    </p>
                  </div>
                </div>
                <Badge variant={apiKeyActive ? "default" : "secondary"}>
                  {apiKeyActive ? "Aktif" : "Tidak Aktif"}
                </Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  variant="outline"
                  onClick={handleToggleApiKey}
                  disabled={isToggling}
                >
                  {isToggling ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : apiKeyActive ? (
                    <Ban className="mr-2 h-4 w-4" />
                  ) : (
                    <PlayCircle className="mr-2 h-4 w-4" />
                  )}
                  {apiKeyActive ? "Revoke API Key" : "Reactivate API Key"}
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <RotateCw className="mr-2 h-4 w-4" />
                      Rotate API Key
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Rotate API Key</DialogTitle>
                      <DialogDescription>
                        Ini akan membuat API key baru dan menonaktifkan API key lama.
                        API key baru hanya akan ditampilkan sekali. Pastikan Anda siap untuk menyimpannya.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => {}}>
                        Batal
                      </Button>
                      <Button onClick={handleRotateKey} disabled={isRotating}>
                        {isRotating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isRotating ? "Memproses..." : "Ya, Rotate Key"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Tenant</CardTitle>
              <CardDescription>Detail informasi tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">ID Tenant</dt>
                  <dd className="text-sm font-mono">{tenant.id}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">Nama Tenant</dt>
                  <dd className="text-sm">{tenant.name}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">Schema Database</dt>
                  <dd className="text-sm font-mono">{tenant.schema}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">Dibuat</dt>
                  <dd className="text-sm">
                    {new Date(tenant.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">Terakhir Diperbarui</dt>
                  <dd className="text-sm">
                    {new Date(tenant.updatedAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
