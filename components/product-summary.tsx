"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, TrendingUp, Calendar } from "lucide-react"

export function ProductSummary() {
  const [products, setProducts] = useState([])
  const [metricsData, setMetricsData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProductSummary()
  }, [])

  const fetchProductSummary = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (data.success) {
        setProducts(data.products)
        // Fetch latest metrics for each product
        const metricsPromises = data.products.map((product) =>
          fetch(`/api/metrics/${product.id}/latest`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then((res) => res.json()),
        )

        const metricsResults = await Promise.all(metricsPromises)
        const metricsMap = {}

        data.products.forEach((product, index) => {
          if (metricsResults[index].success) {
            metricsMap[product.id] = metricsResults[index].metrics
          }
        })

        setMetricsData(metricsMap)
      }
    } catch (err) {
      console.error("Failed to fetch product summary:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatMetricValue = (value, type) => {
    if (!value) return "N/A"

    switch (type) {
      case "currency":
        return `$${Number.parseFloat(value).toLocaleString()}`
      case "percentage":
        return `${value}%`
      default:
        return Number.parseFloat(value).toLocaleString()
    }
  }

  if (loading) {
    return <div className="flex justify-center py-8">Loading product summary...</div>
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No products available to display.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Product Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const metrics = JSON.parse(product.metrics || "[]")
          const latestData = metricsData[product.id] || []

          return (
            <Card key={product.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Package className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                </div>
                <CardDescription>{product.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Latest Metrics
                  </h4>
                  <div className="space-y-2">
                    {metrics.map((metric) => {
                      const latestValue = latestData.find((d) => d.metric_name === metric.name)
                      return (
                        <div key={metric.name} className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">{metric.name}</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{formatMetricValue(latestValue?.value, metric.type)}</span>
                            <Badge variant="outline" className="text-xs">
                              {metric.type}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                    {metrics.length === 0 && <p className="text-sm text-gray-500">No metrics defined</p>}
                  </div>
                </div>

                {latestData.length > 0 && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center text-xs text-gray-500">
                      <Calendar className="h-3 w-3 mr-1" />
                      Last updated: {new Date(latestData[0]?.date).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
