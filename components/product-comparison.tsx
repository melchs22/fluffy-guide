"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ChartComponent } from "@/components/chart-component"
import { GitCompare, Download } from "lucide-react"

interface Product {
  id: number
  name: string
  description: string
  metrics: string
}

export function ProductComparison() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProducts, setSelectedProducts] = useState<number[]>([])
  const [availableMetrics, setAvailableMetrics] = useState<string[]>([])
  const [selectedMetric, setSelectedMetric] = useState("")
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  })
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (selectedProducts.length > 0 && selectedMetric) {
      fetchComparisonData()
    }
  }, [selectedProducts, selectedMetric, dateRange])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products")
      const data = await response.json()
      if (data.success) {
        setProducts(data.products)
        // Find common metrics across all products
        const allMetrics = data.products.flatMap((p: Product) => JSON.parse(p.metrics || "[]"))
        const metricCounts: Record<string, number> = {}
        allMetrics.forEach((metric: string) => {
          metricCounts[metric] = (metricCounts[metric] || 0) + 1
        })
        const commonMetrics = Object.keys(metricCounts).filter((name) => metricCounts[name] > 1)
        setAvailableMetrics(commonMetrics)
        if (commonMetrics.length > 0) {
          setSelectedMetric(commonMetrics[0])
        }
      }
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
  }

  const fetchComparisonData = async () => {
    if (selectedProducts.length === 0 || !selectedMetric) return

    setLoading(true)
    try {
      const productIds = selectedProducts.join(",")
      const response = await fetch(
        `/api/metrics/compare?products=${productIds}&metric=${selectedMetric}&startDate=${dateRange.start}&endDate=${dateRange.end}`,
      )
      const data = await response.json()
      if (data.success) {
        setChartData(data.data)
      }
    } catch (err) {
      console.error("Failed to fetch comparison data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleProductSelection = (productId: number, checked: boolean) => {
    if (checked) {
      setSelectedProducts((prev) => [...prev, productId])
    } else {
      setSelectedProducts((prev) => prev.filter((id) => id !== productId))
    }
  }

  const handleExportComparison = async () => {
    if (selectedProducts.length === 0) return

    setExporting(true)
    try {
      // Export data for all selected products
      for (const productId of selectedProducts) {
        const product = products.find((p) => p.id === productId)
        if (product) {
          const response = await fetch(
            `/api/metrics/export?productId=${productId}&startDate=${dateRange.start}&endDate=${dateRange.end}&format=xlsx`,
          )

          if (response.ok) {
            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `${product.name}_comparison_${new Date().toISOString().split("T")[0]}.xlsx`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
          }
        }
      }
    } catch (err) {
      console.error("Failed to export comparison data:", err)
    } finally {
      setExporting(false)
    }
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <GitCompare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No products available for comparison.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Product Comparison</h2>
          <p className="text-muted-foreground">Compare metrics across multiple products</p>
        </div>
        {selectedProducts.length > 0 && (
          <Button onClick={handleExportComparison} disabled={exporting}>
            <Download className="w-4 h-4 mr-2" />
            {exporting ? "Exporting..." : "Export Selected"}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Select Products</CardTitle>
            <CardDescription>Choose products to compare</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {products.map((product) => (
                <div key={product.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`product-${product.id}`}
                    checked={selectedProducts.includes(product.id)}
                    onCheckedChange={(checked) => handleProductSelection(product.id, !!checked)}
                  />
                  <label
                    htmlFor={`product-${product.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {product.name}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Select metric and date range</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Metric</label>
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                disabled={availableMetrics.length === 0}
              >
                <option value="">Select a metric</option>
                {availableMetrics.map((metric) => (
                  <option key={metric} value={metric}>
                    {metric}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>Comparison status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                <strong>Products:</strong> {selectedProducts.length} selected
              </p>
              <p className="text-sm">
                <strong>Metric:</strong> {selectedMetric || "None selected"}
              </p>
              <p className="text-sm">
                <strong>Date Range:</strong> {dateRange.start} to {dateRange.end}
              </p>
              <p className="text-sm">
                <strong>Status:</strong>{" "}
                {selectedProducts.length > 0 && selectedMetric ? "Ready to compare" : "Select products and metric"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedProducts.length > 0 && selectedMetric && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <GitCompare className="h-5 w-5" />
              <span>{selectedMetric} Comparison</span>
            </CardTitle>
            <CardDescription>
              Comparing {selectedMetric} across {selectedProducts.length} products
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : chartData ? (
              <ChartComponent type="bar" data={chartData} title={`${selectedMetric} Comparison`} />
            ) : (
              <div className="text-center py-8 text-gray-500">No data available for comparison</div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
