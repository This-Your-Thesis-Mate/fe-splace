"use client"

import { useState, useEffect } from "react"
import {
  Wallet,
  Building2,
  Search,
  Pencil,
  Loader2,
  Plus,
  TrendingUp,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { getAllTenants, setWalletQuota, addWalletQuota } from "@/lib/api-client"

export default function AdminWalletsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [editTenant, setEditTenant] = useState<Tenant | null>(null)
  const [addTenant, setAddTenant] = useState<Tenant | null>(null)
  const [walletAmount, setWalletAmount] = useState("")
  const [addAmount, setAddAmount] = useState("")

  useEffect(() => {
    fetchTenants()
  }, [])

  const fetchTenants = async () => {
    try {
      setIsFetching(true)
      const data = await getAllTenants()
      setTenants(data)
    } catch (error) {
      console.error('Failed to fetch tenants:', error)
    } finally {
      setIsFetching(false)
    }
  }

  const filteredTenants = tenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.userName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalQuota = tenants.reduce((sum, t) => sum + t.wallet.quota, 0)
  const maxQuota = 50000
  const averageQuota = tenants.length > 0 ? totalQuota / tenants.length : 0
  const lowQuotaTenants = tenants.filter((t) => t.wallet.quota < 500).length

  const handleSetQuota = async () => {
    if (!editTenant) return
    try {
      setIsLoading(true)
      await setWalletQuota(editTenant.id, Number.parseInt(walletAmount) || 0)
      await fetchTenants()
      setEditTenant(null)
      setWalletAmount("")
    } catch (error) {
      console.error('Failed to set quota:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddQuota = async () => {
    if (!addTenant) return
    try {
      setIsLoading(true)
      const amountToAdd = Number.parseInt(addAmount) || 0
      await addWalletQuota(addTenant.id, amountToAdd)
      await fetchTenants()
      setAddTenant(null)
      setAddAmount("")
    } catch (error) {
      console.error('Failed to add quota:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const openEditDialog = (tenant: Tenant) => {
    setEditTenant(tenant)
    setWalletAmount(tenant.wallet.quota.toString())
  }

  const openAddDialog = (tenant: Tenant) => {
    setAddTenant(tenant)
    setAddAmount("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet Management</h1>
        <p className="text-muted-foreground">
          Kelola quota wallet semua tenant
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Quota</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuota.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">total token</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Quota</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageQuota).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">token per tenant</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Quota</CardTitle>
            <Wallet className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{lowQuotaTenants}</div>
            <p className="text-xs text-muted-foreground">tenants with low quota</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Wallets</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length}</div>
            <p className="text-xs text-muted-foreground">active wallets</p>
          </CardContent>
        </Card>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Total Quota Overview</CardTitle>
          <CardDescription>Quota distribution across platforms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Total Allocated</span>
              <span className="font-medium">{totalQuota.toLocaleString()} / {maxQuota.toLocaleString()} tokens</span>
            </div>
            <Progress value={(totalQuota / maxQuota) * 100} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>List of Wallets</CardTitle>
              <CardDescription>{filteredTenants.length} wallets found</CardDescription>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Institution</TableHead>
                <TableHead>Quota</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTenants.map((tenant) => {
                const quota = tenant.wallet.quota
                const isLow = quota < 500
                const isEmpty = quota === 0

                return (
                  <TableRow key={tenant.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${isLow ? "bg-amber-100" : "bg-primary/10"}`}>
                          <Wallet className={`h-4 w-4 ${isLow ? "text-amber-600" : "text-primary"}`} />
                        </div>
                        <div>
                          <p className="font-medium">{tenant.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {tenant.wallet.id}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{tenant.userName}</p>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className={`font-mono text-sm font-medium ${isLow ? "text-amber-600" : ""}`}>
                          {quota.toLocaleString()} tokens
                        </p>
                        <Progress
                          value={(quota / maxQuota) * 100}
                          className={`h-1 w-24 ${isLow ? "[&>div]:bg-amber-500" : ""}`}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      {isEmpty ? (
                        <Badge variant="destructive">Empty</Badge>
                      ) : isLow ? (
                        <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700">
                          Low
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-green-300 bg-green-50 text-green-700">
                          Normal
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openAddDialog(tenant)}
                        >
                          <Plus className="mr-1 h-4 w-4" />
                          Add
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(tenant)}
                        >
                          <Pencil className="mr-1 h-4 w-4" />
                          Set
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Set Quota Dialog */}
      <Dialog open={!!editTenant} onOpenChange={() => setEditTenant(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Wallet Quota</DialogTitle>
            <DialogDescription>
              Set new quota for wallet "{editTenant?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Quota</Label>
              <p className="text-2xl font-bold">
                {editTenant?.wallet.quota.toLocaleString()} token
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quota">New Quota</Label>
              <Input
                id="quota"
                type="number"
                value={walletAmount}
                onChange={(e) => setWalletAmount(e.target.value)}
                placeholder="Enter new quota"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTenant(null)}>
              Cancel
            </Button>
            <Button onClick={handleSetQuota} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Quota Dialog */}
      <Dialog open={!!addTenant} onOpenChange={() => setAddTenant(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Quota</DialogTitle>
            <DialogDescription>
              Add quota for wallet "{addTenant?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Quota</Label>
              <p className="text-2xl font-bold">
                {addTenant?.wallet.quota.toLocaleString()} tokens
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-amount">Amount to Add</Label>
              <Input
                id="add-amount"
                type="number"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="Enter amount to add"
              />
            </div>
            {addAmount && (
              <div className="rounded-lg bg-muted p-3">
                <p className="text-sm text-muted-foreground">Quota after addition:</p>
                <p className="text-lg font-bold">
                  {((addTenant?.wallet.quota ?? 0) + (Number.parseInt(addAmount) || 0)).toLocaleString()} token
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddTenant(null)}>
              Cancel
            </Button>
            <Button onClick={handleAddQuota} disabled={isLoading || !addAmount}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Quota
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
