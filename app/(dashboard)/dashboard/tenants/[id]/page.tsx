"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  Key,
  Settings,
  Copy,
  RotateCw,
  Ban,
  PlayCircle,
  Loader2,
  AlertTriangle,
  CheckCircle2,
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
import { getApiKey, getTenantById, reactivateApiKey, revokeApiKey, rotateApiKey } from "@/lib/api-client"
import { type Tenant } from "@/lib/types"

export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [isLoadingTenant, setIsLoadingTenant] = useState(true)

  const [isRotating, setIsRotating] = useState(false)
  const [newApiKey, setNewApiKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [apiKeyActive, setApiKeyActive] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingTenant(true)
        const tenantData = await getTenantById(id)
        setTenant(tenantData)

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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/tenants">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{tenant.name}</h1>
          <p className="text-muted-foreground text-sm">{tenant.schema}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/tenants/${tenant.id}/edit`}>
            <Settings className="mr-2 h-4 w-4" />
            Edit
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="basic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="basic">Informasi Dasar</TabsTrigger>
          <TabsTrigger value="apikey">API Key</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Tenant</CardTitle>
              <CardDescription>Detail dasar tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-muted-foreground">Nama Tenant</dt>
                  <dd className="text-sm font-medium">{tenant.name}</dd>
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
              </dl>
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
      </Tabs>
    </div>
  )
}
