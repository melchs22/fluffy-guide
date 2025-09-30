"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartComponent } from "@/components/chart-component"
import { TrendingUp, Download, Filter } from "lucide-react"

interface Product {
  id: number
  name: string
  description: string
  metrics: string
}

export function MetricsVisualization() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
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
    if (selectedProduct && selectedMetric) {
      fetchChartData()
    }
  }, [selectedProduct, selectedMetric, dateRange])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products")
      const data = await response.json()
      if (data.success) {
        setProducts(data.products)
        if (data.products.length > 0) {
          setSelectedProduct(data.products[0])
          const metrics = JSON.parse(data.products[0].metrics || "[]")
          if (metrics.length > 0) {
            setSelectedMetric(metrics[0])
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
  }

  const fetchChartData = async () => {
    if (!selectedProduct || !selectedMetric) return

    setLoading(true)
    try {
      const response = await fetch(
        `/api/metrics/chart?productId=${selectedProduct.id}&metric=${selectedMetric}&startDate=${dateRange.start}&endDate=${dateRange.end}`,
      )
      const data = await response.json()
      if (data.success) {
        setChartData(data.data)
      }
    } catch (err) {
      console.error("Failed to fetch chart data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    if (!selectedProduct) return

    setExporting(true)
    try {
      const response = await fetch(
        `/api/metrics/export?productId=${selectedProduct.id}&startDate=${dateRange.start}&endDate=${dateRange.end}&format=xlsx`,
      )

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${selectedProduct.name}_metrics_${new Date().toISOString().split("T")[0]}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (err) {
      console.error("Failed to export data:", err)
    } finally {
      setExporting(false)
    }
  }

  const handleProductChange = (productId: string) => {
    const product = products.find((p) => p.id.toString() === productId)
    setSelectedProduct(product || null)
    if (product) {
      const metrics = JSON.parse(product.metrics || "[]")
      if (metrics.length > 0) {
        setSelectedMetric(metrics[0])
      } else {
        setSelectedMetric("")
      }
    }
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No products available for visualization.</p>
        </CardContent>
      </Card>
    )
  }

  const selectedMetrics = selectedProduct ? JSON.parse(selectedProduct.metrics || "[]") : []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Metrics Visualization & Export</h2>
          <p className="text-muted-foreground">Visualize metrics data and export to Excel</p>
        </div>
        {selectedProduct && (
          <Button onClick={handleExport} disabled={exporting}>
            <Download className="w-4 h-4 mr-2" />
            {exporting ? "Exporting..." : "Export to Excel"}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters & Configuration
          </CardTitle>
          <CardDescription>Select product, metric, and date range for visualization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Product</label>
              <Select value={selectedProduct?.id.toString() || ""} onValueChange={handleProductChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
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

            <div className="space-y-2">
              <label className="text-sm font-medium">Metric</label>
              <Select value={selectedMetric} onValueChange={setSelectedMetric} disabled={selectedMetrics.length === 0}>
                <SelectTrigger>
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {selectedMetrics.map((metric: string) => (
                    <SelectItem key={metric} value={metric}>
                      {metric}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
          </div>
        </CardContent>
      </Card>

      {selectedProduct && selectedMetric && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>
                {selectedMetric} Trend for {selectedProduct.name}
              </span>
            </CardTitle>
            <CardDescription>
              Data from {dateRange.start} to {dateRange.end}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : chartData ? (
              <ChartComponent type="line" data={chartData} title={`${selectedMetric} Over Time`} />
            ) : (
              <div className="text-center py-8 text-gray-500">No data available for the selected period</div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
