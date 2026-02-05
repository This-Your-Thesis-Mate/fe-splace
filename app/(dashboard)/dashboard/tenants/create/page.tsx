"use client"

import React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, CheckCircle2, Copy, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { type Feature } from "@/lib/types"
import { getAllFeatures, createTenant } from "@/lib/api-client"

export default function CreateTenantPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [step, setStep] = useState<"form" | "success">("form")
  const [tenantName, setTenantName] = useState("")
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([])
  const [generatedApiKey, setGeneratedApiKey] = useState("")
  const [copied, setCopied] = useState(false)
  const [features, setFeatures] = useState<Feature[]>([])

  useEffect(() => {
    fetchFeatures()
  }, [])

  const fetchFeatures = async () => {
    try {
      setIsFetching(true)
      const data = await getAllFeatures()
      setFeatures(data)
    } catch (error) {
      console.error('Failed to fetch features:', error)
    } finally {
      setIsFetching(false)
    }
  }

  const handleFeatureToggle = (featureId: string, checked: boolean) => {
    setSelectedFeatures((prev) => {
      if (checked) {
        return prev.includes(featureId) ? prev : [...prev, featureId]
      }
      return prev.filter((id) => id !== featureId)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsLoading(true)
      
      const result = await createTenant({
        name: tenantName,
        defaultFeatureIds: selectedFeatures,
      })

      // Generate a fake API key to display (in real app, return from API)
      const fakeApiKey = `mt_${btoa(tenantName + Date.now()).slice(0, 32)}_${Math.random().toString(36).slice(2, 10)}`
      setGeneratedApiKey(fakeApiKey)
      setStep("success")
    } catch (error) {
      console.error('Failed to create tenant:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const copyApiKey = async () => {
    await navigator.clipboard.writeText(generatedApiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (step === "success") {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/tenants">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Tenant Berhasil Dibuat</h1>
            <p className="text-muted-foreground">Simpan API key Anda dengan aman</p>
          </div>
        </div>

        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-green-800">Onboarding Selesai!</CardTitle>
                <CardDescription className="text-green-700">
                  Tenant "{tenantName}" telah berhasil dibuat
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-background border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Nama Tenant</span>
                <span className="text-sm">{tenantName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Fitur Aktif</span>
                <span className="text-sm">{selectedFeatures.length} fitur</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Quota Wallet</span>
                <span className="text-sm">0 token</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Alert variant="destructive" className="border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Simpan API Key Anda!</AlertTitle>
          <AlertDescription className="text-amber-800">
            API key hanya ditampilkan SEKALI INI SAJA. Pastikan Anda menyimpannya di tempat yang aman.
            Jika hilang, Anda harus melakukan rotate API key.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>API Key</CardTitle>
            <CardDescription>
              Gunakan API key ini untuk mengakses API tenant Anda
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-lg bg-muted px-4 py-3 font-mono text-sm break-all">
                {generatedApiKey}
              </code>
              <Button variant="outline" size="icon" onClick={copyApiKey}>
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button variant="outline" asChild className="flex-1 bg-transparent">
            <Link href="/dashboard/tenants">Lihat Daftar Tenant</Link>
          </Button>
          <Button asChild className="flex-1">
            <Link href="/dashboard">Ke Dashboard</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/tenants">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Buat Tenant Baru</h1>
          <p className="text-muted-foreground">
            Buat tenant baru dengan fitur yang Anda butuhkan
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informasi Tenant</CardTitle>
            <CardDescription>
              Masukkan nama tenant dan pilih fitur yang diinginkan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Tenant</Label>
              <Input
                id="name"
                placeholder="Contoh: My Store, My App, dll"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                required
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Nama ini akan digunakan untuk identifikasi tenant Anda
              </p>
            </div>

            <div className="space-y-3">
              <Label>Pilih Fitur</Label>
              <p className="text-sm text-muted-foreground">
                Pilih fitur yang ingin diaktifkan untuk tenant ini
              </p>
              {isFetching ? (
                <div className="text-center py-4 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                  Memuat fitur...
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {features.map((feature) => (
                    <div
                      key={feature.id}
                      className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                        selectedFeatures.includes(feature.id)
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <Checkbox
                        id={feature.id}
                        checked={selectedFeatures.includes(feature.id)}
                        onCheckedChange={(checked) =>
                          !isLoading && handleFeatureToggle(feature.id, checked === true)
                        }
                        disabled={isLoading}
                      />
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor={feature.id}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {feature.name}
                        </label>
                        <p className="text-xs text-muted-foreground mt-1">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Alert>
              <AlertTitle>Apa yang akan dibuat?</AlertTitle>
              <AlertDescription>
                Sistem akan secara otomatis membuat:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Schema database khusus untuk tenant</li>
                  <li>Subscription dengan fitur yang dipilih</li>
                  <li>API key untuk akses API</li>
                  <li>Wallet dengan quota 0 (dapat ditambah nanti)</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <div className="flex gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            className="flex-1 bg-transparent"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Batal
          </Button>
          <Button type="submit" className="flex-1" disabled={isLoading || !tenantName}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Membuat Tenant..." : "Buat Tenant"}
          </Button>
        </div>
      </form>
    </div>
  )
}
