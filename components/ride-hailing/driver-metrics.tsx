"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartComponent } from "@/components/chart-component"
import { Car, DollarSign, TrendingUp, Download, Clock } from "lucide-react"

interface DriverMetricsProps {
  userRole: string
}

export function DriverMetrics({ userRole }: DriverMetricsProps) {
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedDateFilter, setSelectedDateFilter] = useState("last_7_days")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [districts, setDistricts] = useState<string[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [metrics, setMetrics] = useState({
    totalDrivers: 0,
    avgTripsPerDriver: 0,
    avgEarningsPerDriver: 0,
    avgDistancePerDriver: 0,
    avgWaitTime: 0,
    totalTrips: 0,
    totalEarnings: 0,
  })

  useEffect(() => {
    fetchDriverMetrics()
    fetchDistricts()
    fetchCategories()
  }, [selectedDistrict, selectedDateFilter, selectedCategory])

  const fetchDriverMetrics = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
        category: selectedCategory,
      })

      const response = await fetch(`/api/ride-hailing/driver-metrics?${params}`)
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
      }

      // Fetch trends data
      const trendsResponse = await fetch(`/api/ride-hailing/driver-trends?${params}`)
      if (trendsResponse.ok) {
        const trendsData = await trendsResponse.json()
        setChartData(
          trendsData.dates?.map((date: string, index: number) => ({
            date,
            trips: trendsData.trip_counts?.[index] || 0,
            earnings: trendsData.driver_earnings?.[index] || 0,
            drivers: trendsData.driver_counts?.[index] || 0,
          })) || [],
        )
      }
    } catch (error) {
      console.error("Error fetching driver metrics:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDistricts = async () => {
    try {
      const response = await fetch("/api/ride-hailing/districts")
      if (response.ok) {
        const data = await response.json()
        setDistricts(data.districts || [])
      }
    } catch (error) {
      console.error("Error fetching districts:", error)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/ride-hailing/categories")
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories || [])
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const exportData = async () => {
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
        category: selectedCategory,
      })

      const response = await fetch(`/api/ride-hailing/export-driver-metrics?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.style.display = "none"
        a.href = url
        a.download = `driver_metrics_${new Date().toISOString().split("T")[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("Error exporting data:", error)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Car className="h-5 w-5" />
            <span>Driver Metrics</span>
          </CardTitle>
          <CardDescription>Track driver performance, earnings, and activity patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All districts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {districts.map((district) => (
                  <SelectItem key={district} value={district}>
                    {district}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedDateFilter} onValueChange={setSelectedDateFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="yesterday">Yesterday</SelectItem>
                <SelectItem value="last_3_days">Last 3 days</SelectItem>
                <SelectItem value="last_7_days">Last 7 days</SelectItem>
                <SelectItem value="this_month">This month</SelectItem>
                <SelectItem value="last_month">Last month</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={exportData} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Drivers</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalDrivers}</div>
            <p className="text-xs text-muted-foreground">Active in selected period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Trips/Driver</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgTripsPerDriver}</div>
            <p className="text-xs text-muted-foreground">Per driver in period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Earnings/Driver</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.avgEarningsPerDriver}</div>
            <p className="text-xs text-muted-foreground">After commission</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Wait Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgWaitTime} min</div>
            <p className="text-xs text-muted-foreground">Per trip</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Driver Activity Trends</CardTitle>
            <CardDescription>Daily active drivers and trip completion</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartComponent
              data={chartData}
              type="line"
              xKey="date"
              yKeys={[
                { key: "drivers", name: "Active Drivers", color: "#8884d8" },
                { key: "trips", name: "Completed Trips", color: "#82ca9d" },
              ]}
              height={250}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Earnings Trends</CardTitle>
            <CardDescription>Daily driver earnings after commission</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartComponent
              data={chartData}
              type="bar"
              xKey="date"
              yKeys={[{ key: "earnings", name: "Driver Earnings ($)", color: "#ffc658" }]}
              height={250}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
          <CardDescription>Key performance indicators for the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Total Trips Completed</div>
              <div className="text-2xl font-bold">{metrics.totalTrips}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Total Driver Earnings</div>
              <div className="text-2xl font-bold">${metrics.totalEarnings}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Avg Distance/Driver</div>
              <div className="text-2xl font-bold">{metrics.avgDistancePerDriver} km</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
