"use client"

import { useEffect, useState } from "react"
import {
  Layers,
  Search,
  Code2,
  CheckCircle2,
  Circle,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getAllFeatures } from "@/lib/api-client"
import { type Feature } from "@/lib/types"

export default function FeaturesDocumentationPage() {
  const [features, setFeatures] = useState<Feature[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isFetching, setIsFetching] = useState(true)

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        setIsFetching(true)
        const data = await getAllFeatures()
        setFeatures(data)
      } catch (error) {
        console.error("Failed to fetch features:", error)
      } finally {
        setIsFetching(false)
      }
    }

    fetchFeatures()
  }, [])

  const filteredFeatures = features.filter(
    (feature) =>
      feature.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feature.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feature.endpoint.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Features Documentation</h1>
        <p className="text-muted-foreground">
          View available API features and their endpoints
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Available Features</CardTitle>
              <CardDescription>
                {isFetching ? "-" : filteredFeatures.length} features available
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search features..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isFetching ? (
            <div className="text-center py-12">
              <Layers className="mx-auto h-12 w-12 text-muted-foreground/50 animate-pulse" />
              <p className="mt-4 text-muted-foreground">Loading features...</p>
            </div>
          ) : filteredFeatures.length === 0 ? (
            <div className="text-center py-12">
              <Layers className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No features found</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
                {searchTerm ? "Try adjusting your search terms" : "No features available yet"}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredFeatures.map((feature) => (
                <Card key={feature.id} className="border">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                          <Code2 className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base">{feature.name}</CardTitle>
                          <CardDescription className="text-xs mt-1">
                            {feature.description}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge
                        variant={feature.isActive ? "default" : "outline"}
                        className="flex-shrink-0"
                      >
                        {feature.isActive ? (
                          <>
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Active
                          </>
                        ) : (
                          <>
                            <Circle className="mr-1 h-3 w-3" />
                            Inactive
                          </>
                        )}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-muted-foreground">
                        API Endpoint
                      </div>
                      <code className="block bg-muted rounded px-3 py-2 text-xs font-mono break-all">
                        {feature.endpoint}
                      </code>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Integration Guide</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>
            To use these features in your application:
          </p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>Get your API key from the Tenants page</li>
            <li>Use the feature endpoint shown above in your requests</li>
            <li>Include your API key in the request headers</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
