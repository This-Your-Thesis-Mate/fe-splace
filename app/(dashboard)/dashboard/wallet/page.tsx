"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Wallet, Plus, Building2, Loader2, CheckCircle2, ExternalLink } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { type Tenant } from "@/lib/types"
import { getUserTenants, addWalletQuota } from "@/lib/api-client"

const quotaPackages = [
  { id: "pkg-1", tokens: 1000, price: 50000 },
  { id: "pkg-2", tokens: 5000, price: 200000 },
  { id: "pkg-3", tokens: 10000, price: 350000 },
  { id: "pkg-4", tokens: 50000, price: 1500000 },
]

export default function WalletPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [walletBalances, setWalletBalances] = useState<Record<string, number>>({})
  const [selectedTenant, setSelectedTenant] = useState<string>("")
  const [selectedPackage, setSelectedPackage] = useState<string>("")
  const [customAmount, setCustomAmount] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    fetchTenants()
  }, [])

  const fetchTenants = async () => {
    try {
      setIsFetching(true)
      const tenantsData = await getUserTenants()
      setTenants(tenantsData)
      const balances: Record<string, number> = {}
      for (const tenant of tenantsData) {
        balances[tenant.id] = tenant.wallet.quota
      }
      setWalletBalances(balances)
    } catch (error) {
      console.error('Failed to fetch tenants:', error)
    } finally {
      setIsFetching(false)
    }
  }
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const totalQuota = Object.values(walletBalances).reduce((sum, q) => sum + q, 0)
  const maxQuota = 50000

  const handlePurchase = async () => {
    if (!selectedTenant) return

    try {
      setIsLoading(true)
      
      const tokensToAdd = selectedPackage
        ? quotaPackages.find((p) => p.id === selectedPackage)?.tokens ?? 0
        : Number.parseInt(customAmount) || 0

      await addWalletQuota(selectedTenant, tokensToAdd)

      const tenant = tenants.find((t) => t.id === selectedTenant)
      setSuccessMessage(
        `Berhasil menambahkan ${tokensToAdd.toLocaleString()} token ke wallet ${tenant?.name}`
      )

      await fetchTenants()
      
      setSelectedTenant("")
      setSelectedPackage("")
      setCustomAmount("")
      setDialogOpen(false)

      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (error) {
      console.error('Failed to purchase quota:', error)
      setSuccessMessage(null)
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
          <p className="text-muted-foreground">Kelola quota token untuk tenant Anda</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
                Pilih tenant dan jumlah quota yang ingin dibeli
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Pilih Tenant</Label>
                <Select value={selectedTenant} onValueChange={setSelectedTenant}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tenant" />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          {tenant.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(pkg.price)}
                      </p>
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
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button
                onClick={handlePurchase}
                disabled={isLoading || !selectedTenant || (!selectedPackage && !customAmount)}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Memproses..." : "Beli Sekarang"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          {successMessage}
        </div>
      )}

      {/* Total Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Total Quota</CardTitle>
          <CardDescription>Total quota dari semua tenant</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">{totalQuota.toLocaleString()}</span>
            <span className="text-muted-foreground">token</span>
          </div>
          <Progress
            value={(totalQuota / maxQuota) * 100}
            className="mt-4"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            {((totalQuota / maxQuota) * 100).toFixed(1)}% dari kapasitas maksimum
          </p>
        </CardContent>
      </Card>

      {/* Wallet per Tenant */}
      <Card>
        <CardHeader>
          <CardTitle>Wallet per Tenant</CardTitle>
          <CardDescription>Saldo quota masing-masing tenant</CardDescription>
        </CardHeader>
        <CardContent>
          {tenants.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">Belum ada wallet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Buat tenant terlebih dahulu untuk mendapatkan wallet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tenants.map((tenant) => {
                const balance = walletBalances[tenant.id]
                const percentage = (balance / maxQuota) * 100
                const isLow = balance < 500

                return (
                  <div key={tenant.id} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{tenant.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {tenant.subscription.status === "ACTIVE" ? "Aktif" : tenant.subscription.status}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${isLow ? "text-amber-600" : ""}`}>
                          {balance.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">token</p>
                      </div>
                    </div>
                    <Progress
                      value={percentage}
                      className={isLow ? "[&>div]:bg-amber-500" : ""}
                    />
                    {isLow && balance > 0 && (
                      <p className="mt-2 text-xs text-amber-600">
                        Quota hampir habis. Pertimbangkan untuk menambah quota.
                      </p>
                    )}
                    {balance === 0 && (
                      <p className="mt-2 text-xs text-red-600">
                        Quota habis. Tambah quota untuk melanjutkan penggunaan.
                      </p>
                    )}
                    <div className="mt-3 pt-3 border-t">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/tenants/${tenant.id}?tab=wallet`}>
                          <ExternalLink className="mr-2 h-3 w-3" />
                          Lihat Detail Wallet
                        </Link>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
