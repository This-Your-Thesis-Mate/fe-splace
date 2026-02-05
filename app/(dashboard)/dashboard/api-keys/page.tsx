"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Key,
  CheckCircle2,
  XCircle,
  RotateCw,
  Ban,
  PlayCircle,
  Loader2,
  Copy,
  AlertTriangle,
  Eye,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { type Tenant } from "@/lib/types"
import { getApiKey, getUserTenants, reactivateApiKey, revokeApiKey, rotateApiKey } from "@/lib/api-client"

export default function ApiKeysPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const [apiKeyStates, setApiKeyStates] = useState<Record<string, boolean>>({})
  const [apiKeys, setApiKeys] = useState<Record<string, { createdAt: string; updatedAt: string; isActive: boolean } | null>>({})
  const [newApiKeys, setNewApiKeys] = useState<Record<string, string>>({})
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tenantsData = await getUserTenants()
        setTenants(tenantsData)

        const apiKeyResults = await Promise.all(
          tenantsData.map((tenant) => getApiKey(tenant.id).catch(() => null))
        )

        const keyMap: Record<string, { createdAt: string; updatedAt: string; isActive: boolean } | null> = {}
        const stateMap: Record<string, boolean> = {}

        tenantsData.forEach((tenant, index) => {
          const key = apiKeyResults[index]
          keyMap[tenant.id] = key ? { createdAt: key.createdAt, updatedAt: key.updatedAt, isActive: key.isActive } : null
          stateMap[tenant.id] = key?.isActive ?? false
        })

        setApiKeys(keyMap)
        setApiKeyStates(stateMap)
      } catch (error) {
        console.error("Failed to fetch API keys:", error)
      }
    }

    fetchData()
  }, [])

  const handleToggle = async (tenantId: string) => {
    try {
      setLoadingStates((prev) => ({ ...prev, [tenantId]: true }))
      const isActive = apiKeyStates[tenantId]

      if (isActive) {
        await revokeApiKey(tenantId)
      } else {
        await reactivateApiKey(tenantId)
      }

      const updatedKey = await getApiKey(tenantId).catch(() => null)
      setApiKeyStates((prev) => ({ ...prev, [tenantId]: updatedKey?.isActive ?? !isActive }))
      setApiKeys((prev) => ({
        ...prev,
        [tenantId]: updatedKey
          ? { createdAt: updatedKey.createdAt, updatedAt: updatedKey.updatedAt, isActive: updatedKey.isActive }
          : null,
      }))
    } catch (error) {
      console.error("Failed to toggle API key:", error)
    } finally {
      setLoadingStates((prev) => ({ ...prev, [tenantId]: false }))
    }
  }

  const handleRotate = async (tenantId: string, tenantName: string) => {
    try {
      setLoadingStates((prev) => ({ ...prev, [`rotate-${tenantId}`]: true }))
      const result = await rotateApiKey(tenantId)
      setNewApiKeys((prev) => ({ ...prev, [tenantId]: result.newApiKey }))

      const updatedKey = await getApiKey(tenantId).catch(() => null)
      setApiKeyStates((prev) => ({ ...prev, [tenantId]: updatedKey?.isActive ?? true }))
      setApiKeys((prev) => ({
        ...prev,
        [tenantId]: updatedKey
          ? { createdAt: updatedKey.createdAt, updatedAt: updatedKey.updatedAt, isActive: updatedKey.isActive }
          : null,
      }))
    } catch (error) {
      console.error("Failed to rotate API key:", error)
    } finally {
      setLoadingStates((prev) => ({ ...prev, [`rotate-${tenantId}`]: false }))
    }
  }

  const copyToClipboard = async (key: string, tenantId: string) => {
    await navigator.clipboard.writeText(key)
    setCopiedKey(tenantId)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const activeKeys = Object.values(apiKeyStates).filter(Boolean).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">API Keys</h1>
        <p className="text-muted-foreground">Kelola API key untuk semua tenant Anda</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total API Keys</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length}</div>
            <p className="text-xs text-muted-foreground">API key terdaftar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">API Keys Aktif</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeKeys}</div>
            <p className="text-xs text-muted-foreground">sedang aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">API Keys Tidak Aktif</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length - activeKeys}</div>
            <p className="text-xs text-muted-foreground">tidak aktif</p>
          </CardContent>
        </Card>
      </div>

      {/* New API Keys Alert */}
      {Object.keys(newApiKeys).length > 0 && (
        <Alert variant="destructive" className="border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>API Key Baru Dibuat!</AlertTitle>
          <AlertDescription className="text-amber-800">
            API key baru hanya ditampilkan SEKALI. Pastikan Anda menyimpannya dengan aman.
          </AlertDescription>
        </Alert>
      )}

      {/* New API Keys List */}
      {Object.entries(newApiKeys).map(([tenantId, key]) => {
        const tenant = tenants.find((t) => t.id === tenantId)
        return (
          <Card key={tenantId} className="border-green-200 bg-green-50/50">
            <CardHeader>
              <CardTitle className="text-green-800">
                API Key Baru - {tenant?.name}
              </CardTitle>
              <CardDescription className="text-green-700">
                Simpan API key ini dengan aman
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded-lg bg-background border px-4 py-3 font-mono text-sm break-all">
                  {key}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(key, tenantId)}
                >
                  {copiedKey === tenantId ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}

      {/* API Keys Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar API Keys</CardTitle>
          <CardDescription>Semua API key dari tenant Anda</CardDescription>
        </CardHeader>
        <CardContent>
          {tenants.length === 0 ? (
            <div className="text-center py-12">
              <Key className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">Belum ada API key</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Buat tenant terlebih dahulu untuk mendapatkan API key
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dibuat</TableHead>
                  <TableHead>Diperbarui</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => {
                  const apiKey = apiKeys[tenant.id]
                  const isActive = apiKeyStates[tenant.id]
                  const isLoading = loadingStates[tenant.id]
                  const isRotating = loadingStates[`rotate-${tenant.id}`]

                  return (
                    <TableRow key={tenant.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className={`flex h-9 w-9 items-center justify-center rounded-full ${isActive ? "bg-green-100" : "bg-gray-100"}`}>
                            <Key className={`h-4 w-4 ${isActive ? "text-green-600" : "text-gray-400"}`} />
                          </div>
                          <div>
                            <p className="font-medium">{tenant.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {tenant.id}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={isActive ? "default" : "secondary"}>
                          {isActive ? "Aktif" : "Tidak Aktif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {apiKey
                          ? new Date(apiKey.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {apiKey
                          ? new Date(apiKey.updatedAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggle(tenant.id)}
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : isActive ? (
                              <>
                                <Ban className="mr-1 h-4 w-4" />
                                Revoke
                              </>
                            ) : (
                              <>
                                <PlayCircle className="mr-1 h-4 w-4" />
                                Activate
                              </>
                            )}
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <RotateCw className="mr-1 h-4 w-4" />
                                Rotate
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Rotate API Key</DialogTitle>
                                <DialogDescription>
                                  Ini akan membuat API key baru untuk tenant "{tenant.name}" dan menonaktifkan API key lama.
                                  API key baru hanya akan ditampilkan sekali.
                                </DialogDescription>
                              </DialogHeader>
                              <DialogFooter>
                                <Button
                                  onClick={() => handleRotate(tenant.id, tenant.name)}
                                  disabled={isRotating}
                                >
                                  {isRotating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                  {isRotating ? "Memproses..." : "Ya, Rotate Key"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/dashboard/tenants/${tenant.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
