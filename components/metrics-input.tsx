"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar, TrendingUp, Save } from "lucide-react"

interface Product {
  id: number
  name: string
  description: string
  metrics: string
  created_at: string
}

export function MetricsInput() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [metricsData, setMetricsData] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (selectedProduct) {
      const metrics = JSON.parse(selectedProduct.metrics)
      const initialData: Record<string, string> = {}
      metrics.forEach((metric: string) => {
        initialData[metric] = ""
      })
      setMetricsData(initialData)
    }
  }, [selectedProduct])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products")
      const data = await response.json()
      if (data.success) {
        setProducts(data.products)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProduct) return

    setError("")
    setSuccess("")
    setSaving(true)

    // Validate that all metrics have values
    const metrics = JSON.parse(selectedProduct.metrics)
    const hasEmptyValues = metrics.some((metric: string) => !metricsData[metric]?.trim())

    if (hasEmptyValues) {
      setError("Please fill in all metric values")
      setSaving(false)
      return
    }

    try {
      const response = await fetch("/api/metrics/data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: selectedProduct.id,
          metrics: metricsData,
          date: date,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess("Metrics saved successfully!")
        // Reset form
        const initialData: Record<string, string> = {}
        metrics.forEach((metric: string) => {
          initialData[metric] = ""
        })
        setMetricsData(initialData)
      } else {
        setError(data.message)
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const updateMetricValue = (metric: string, value: string) => {
    setMetricsData((prev) => ({
      ...prev,
      [metric]: value,
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading products...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Metrics Input</h2>
        <p className="text-muted-foreground">Enter daily metrics data for your products (Admin Only)</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Input Metrics Data
          </CardTitle>
          <CardDescription>Select a product and date, then enter the metrics values</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Product</label>
                <Select
                  value={selectedProduct?.id.toString() || ""}
                  onValueChange={(value) => {
                    const product = products.find((p) => p.id.toString() === value)
                    setSelectedProduct(product || null)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            {selectedProduct && (
              <div>
                <label className="text-sm font-medium mb-4 block">Metrics Values</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {JSON.parse(selectedProduct.metrics).map((metric: string) => (
                    <div key={metric}>
                      <label className="text-sm text-muted-foreground mb-1 block">{metric}</label>
                      <Input
                        type="number"
                        step="any"
                        placeholder={`Enter ${metric.toLowerCase()}`}
                        value={metricsData[metric] || ""}
                        onChange={(e) => updateMetricValue(metric, e.target.value)}
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={!selectedProduct || saving} className="w-full md:w-auto">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save Metrics"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {products.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <TrendingUp className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No products available</h3>
            <p className="text-muted-foreground text-center">
              Create products first before you can input metrics data.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
