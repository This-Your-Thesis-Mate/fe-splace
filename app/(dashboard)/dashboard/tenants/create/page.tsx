"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, CheckCircle2, Copy, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { createTenant } from "@/lib/api-client"

export default function CreateTenantPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<"form" | "success">("form")
  const [tenantName, setTenantName] = useState("")
  const [generatedApiKey, setGeneratedApiKey] = useState("")
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsLoading(true)
      
      const result = await createTenant({
        name: tenantName,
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
            <h1 className="text-2xl font-bold tracking-tight">Tenant Created Successfully</h1>
            <p className="text-muted-foreground">Save your API key securely</p>
          </div>
        </div>

        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-green-800">Onboarding Complete!</CardTitle>
                <CardDescription className="text-green-700">
                  Tenant "{tenantName}" has been successfully created
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-background border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Tenant Name</span>
                <span className="text-sm">{tenantName}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Alert variant="destructive" className="border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Save Your API Key!</AlertTitle>
          <AlertDescription className="text-amber-800">
            API key is displayed ONLY ONCE. Make sure to store it in a secure location.
            If lost, you will need to rotate your API key.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>API Key</CardTitle>
            <CardDescription>
              Use this API key to access your tenant API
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
            <Link href="/dashboard/tenants">View Tenant List</Link>
          </Button>
          <Button asChild className="flex-1">
            <Link href="/dashboard">Go to Dashboard</Link>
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
          <h1 className="text-2xl font-bold tracking-tight">Create New Tenant</h1>
          <p className="text-muted-foreground">
            Create and configure your new tenant
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Tenant Information</CardTitle>
            <CardDescription>
              Enter a name for your new tenant
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Tenant Name</Label>
              <Input
                id="name"
                placeholder="e.g. My Store, My App, etc."
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                required
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                This name will be used to identify your tenant
              </p>
            </div>

            <Alert>
              <AlertTitle>What will be created?</AlertTitle>
              <AlertDescription>
                The system will automatically create:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Dedicated database schema for the tenant</li>
                  <li>API key for API access</li>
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
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={isLoading || !tenantName}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Creating Tenant..." : "Create Tenant"}
          </Button>
        </div>
      </form>
    </div>
  )
}
