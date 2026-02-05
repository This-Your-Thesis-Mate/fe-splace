"use client"

import { useState, useEffect } from "react"
import {
  Building2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Ban,
  MoreHorizontal,
  Pencil,
  Settings,
  Wallet,
  Loader2,
  Search,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { type Tenant, type Feature } from "@/lib/types"
import { getAllTenants, getAllFeatures, updateSubscriptionStatus, addFeatureToSubscription, removeFeatureFromSubscription, setWalletQuota } from "@/lib/api-client"

const statusConfig = {
  ACTIVE: { label: "Aktif", variant: "default" as const, icon: CheckCircle2 },
  INACTIVE: { label: "Tidak Aktif", variant: "secondary" as const, icon: XCircle },
  SUSPENDED: { label: "Ditangguhkan", variant: "destructive" as const, icon: AlertCircle },
  CANCELLED: { label: "Dibatalkan", variant: "outline" as const, icon: Ban },
}

const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "CANCELLED", label: "Cancelled" },
]

export default function AdminTenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [features, setFeatures] = useState<Feature[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)
  const [editDialog, setEditDialog] = useState<"status" | "features" | "wallet" | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)

  // Edit states
  const [newStatus, setNewStatus] = useState<string>("")
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([])
  const [walletAmount, setWalletAmount] = useState<string>("")

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setIsFetching(true)
      const [tenantsData, featuresData] = await Promise.all([
        getAllTenants(),
        getAllFeatures(),
      ])
      setTenants(tenantsData)
      setFeatures(featuresData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setIsFetching(false)
    }
  }

  const filteredTenants = tenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.userName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const openEditDialog = (tenant: Tenant, type: "status" | "features" | "wallet") => {
    setSelectedTenant(tenant)
    setEditDialog(type)
    if (type === "status") {
      setNewStatus(tenant.subscription.status)
    } else if (type === "features") {
      setSelectedFeatures(tenant.subscription.features.map((f) => f.id))
    } else if (type === "wallet") {
      setWalletAmount(tenant.wallet.quota.toString())
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedTenant) return
    try {
      setIsLoading(true)
      await updateSubscriptionStatus(selectedTenant.id, newStatus as "ACTIVE" | "INACTIVE" | "SUSPENDED" | "CANCELLED")
      await fetchData()
      setEditDialog(null)
      setSelectedTenant(null)
    } catch (error) {
      console.error('Failed to update status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateFeatures = async () => {
    if (!selectedTenant) return
    try {
      setIsLoading(true)
      const currentFeatures = selectedTenant.subscription.features.map(f => f.id)
      
      // Add new features
      for (const featureId of selectedFeatures) {
        if (!currentFeatures.includes(featureId)) {
          await addFeatureToSubscription(selectedTenant.id, featureId)
        }
      }
      
      // Remove features
      for (const featureId of currentFeatures) {
        if (!selectedFeatures.includes(featureId)) {
          await removeFeatureFromSubscription(selectedTenant.id, featureId)
        }
      }
      
      await fetchData()
      setEditDialog(null)
      setSelectedTenant(null)
    } catch (error) {
      console.error('Failed to update features:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateWallet = async () => {
    if (!selectedTenant) return
    try {
      setIsLoading(true)
      await setWalletQuota(selectedTenant.id, Number.parseInt(walletAmount) || 0)
      await fetchData()
      setEditDialog(null)
      setSelectedTenant(null)
    } catch (error) {
      console.error('Failed to update wallet:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFeatureToggle = (featureId: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tenant Management</h1>
        <p className="text-muted-foreground">
          Manage all tenants registered on the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Tenant List</CardTitle>
              <CardDescription>{filteredTenants.length} tenants found</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tenants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant Name</TableHead>
                  <TableHead>Institution</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Features</TableHead>
                  <TableHead>Token Quota</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTenants.map((tenant) => {
                  const status = statusConfig[tenant.subscription.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={tenant.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                            <Building2 className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{tenant.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {tenant.schema}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{tenant.userName}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant} className="gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {tenant.subscription.features.slice(0, 2).map((f) => (
                            <Badge key={f.id} variant="outline" className="text-xs">
                              {f.name}
                            </Badge>
                          ))}
                          {tenant.subscription.features.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{tenant.subscription.features.length - 2}
                            </Badge>
                          )}
                          {tenant.subscription.features.length === 0 && (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-sm">
                          {tenant.wallet.quota.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(tenant.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openEditDialog(tenant, "status")}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Update Status
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditDialog(tenant, "features")}>
                              <Settings className="mr-2 h-4 w-4" />
                              Manage Features
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditDialog(tenant, "wallet")}>
                              <Wallet className="mr-2 h-4 w-4" />
                              Set Quota
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Status Dialog */}
      <Dialog open={editDialog === "status"} onOpenChange={() => setEditDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Subscription Status</DialogTitle>
            <DialogDescription>
              Ubah status subscription untuk tenant "{selectedTenant?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Status Baru</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>
              Batal
            </Button>
            <Button onClick={handleUpdateStatus} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Features Dialog */}
      <Dialog open={editDialog === "features"} onOpenChange={() => setEditDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Features</DialogTitle>
            <DialogDescription>
              Pilih fitur yang aktif untuk tenant "{selectedTenant?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[300px] overflow-y-auto">
            {features.map((feature) => (
              <div
                key={feature.id}
                className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                  selectedFeatures.includes(feature.id)
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => handleFeatureToggle(feature.id)}
              >
                <Checkbox
                  checked={selectedFeatures.includes(feature.id)}
                  onCheckedChange={() => handleFeatureToggle(feature.id)}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{feature.name}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>
              Batal
            </Button>
            <Button onClick={handleUpdateFeatures} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Simpan ({selectedFeatures.length} fitur)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Wallet Dialog */}
      <Dialog open={editDialog === "wallet"} onOpenChange={() => setEditDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Wallet Quota</DialogTitle>
            <DialogDescription>
              Set quota wallet untuk tenant "{selectedTenant?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Quota (tokens)</Label>
              <Input
                type="number"
                value={walletAmount}
                onChange={(e) => setWalletAmount(e.target.value)}
                placeholder="Masukkan jumlah quota"
              />
              <p className="text-xs text-muted-foreground">
                Quota saat ini: {selectedTenant?.wallet.quota.toLocaleString()} token
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>
              Batal
            </Button>
            <Button onClick={handleUpdateWallet} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
