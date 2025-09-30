"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Package, BarChart3, Users } from "lucide-react"

export function DashboardOverview() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalMetrics: 0,
    recentEntries: 0,
    activeUsers: 0,
  })
  const [recentMetrics, setRecentMetrics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOverviewData()
  }, [])

  const fetchOverviewData = async () => {
    try {
      // Fetch products
      const productsResponse = await fetch("/api/products")
      const productsData = await productsResponse.json()

      // Fetch recent metrics
      const metricsResponse = await fetch("/api/metrics/recent")
      const metricsData = await metricsResponse.json()

      if (productsData.success) {
        const products = productsData.products
        const totalMetrics = products.reduce((sum: number, product: any) => {
          return sum + JSON.parse(product.metrics || "[]").length
        }, 0)

        setStats({
          totalProducts: products.length,
          totalMetrics,
          recentEntries: metricsData.success ? metricsData.metrics.length : 0,
          activeUsers: 2, // Demo value
        })
      }

      if (metricsData.success) {
        setRecentMetrics(metricsData.metrics.slice(0, 10))
      }
    } catch (error) {
      console.error("Error fetching overview data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard Overview</h2>
        <p className="text-muted-foreground">Key metrics and recent activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Products</p>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Metrics</p>
                <p className="text-2xl font-bold">{stats.totalMetrics}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Recent Entries</p>
                <p className="text-2xl font-bold">{stats.recentEntries}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
              </div>
              <Users className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Metrics Activity</CardTitle>
          <CardDescription>Latest metrics entries across all products</CardDescription>
        </CardHeader>
        <CardContent>
          {recentMetrics.length > 0 ? (
            <div className="space-y-4">
              {recentMetrics.map((metric: any, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-medium">{metric.product_name}</p>
                      <p className="text-sm text-muted-foreground">{metric.metric_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{metric.value}</p>
                    <p className="text-sm text-muted-foreground">{metric.date}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-muted-foreground">No recent metrics activity</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
