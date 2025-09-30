"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartComponent } from "@/components/chart-component"
import { Users, DollarSign, TrendingUp, Download, XCircle } from "lucide-react"

interface PassengerMetricsProps {
  userRole: string
}

export function PassengerMetrics({ userRole }: PassengerMetricsProps) {
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedDateFilter, setSelectedDateFilter] = useState("last_7_days")
  const [districts, setDistricts] = useState<string[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [metrics, setMetrics] = useState({
    totalPassengers: 0,
    avgTripsPerPassenger: 0,
    avgSpendPerPassenger: 0,
    cancellationRate: 0,
    totalTrips: 0,
    totalRevenue: 0,
    cancelledTrips: 0,
  })

  useEffect(() => {
    fetchPassengerMetrics()
    fetchDistricts()
  }, [selectedDistrict, selectedDateFilter])

  const fetchPassengerMetrics = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/passenger-metrics?${params}`)
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)

        // Generate chart data from the metrics
        generateChartData(data)
      }
    } catch (error) {
      console.error("Error fetching passenger metrics:", error)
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

  const generateChartData = (data: any) => {
    // Create sample chart data based on metrics
    const chartData = [
      { name: "Total Passengers", value: data.totalPassengers },
      { name: "Completed Trips", value: data.totalTrips },
      { name: "Cancelled Trips", value: data.cancelledTrips },
    ]
    setChartData(chartData)
  }

  const exportData = async () => {
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/export-passenger-metrics?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.style.display = "none"
        a.href = url
        a.download = `passenger_metrics_${new Date().toISOString().split("T")[0]}.csv`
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
            <Users className="h-5 w-5" />
            <span>Passenger Metrics</span>
          </CardTitle>
          <CardDescription>Analyze passenger behavior, spending patterns, and satisfaction</CardDescription>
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
            <CardTitle className="text-sm font-medium">Total Passengers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalPassengers}</div>
            <p className="text-xs text-muted-foreground">Unique passengers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Trips/Passenger</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgTripsPerPassenger}</div>
            <p className="text-xs text-muted-foreground">Per passenger</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Spend/Passenger</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.avgSpendPerPassenger}</div>
            <p className="text-xs text-muted-foreground">Per passenger</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.cancellationRate}%</div>
            <p className="text-xs text-muted-foreground">Of all trip requests</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Trip Distribution</CardTitle>
            <CardDescription>Breakdown of completed vs cancelled trips</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartComponent
              data={chartData}
              type="pie"
              xKey="name"
              yKeys={[{ key: "value", name: "Count", color: "#8884d8" }]}
              height={250}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Summary</CardTitle>
            <CardDescription>Total revenue and trip statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Revenue</span>
                <span className="text-lg font-bold">${metrics.totalRevenue}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Completed Trips</span>
                <span className="text-lg font-bold">{metrics.totalTrips}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Cancelled Trips</span>
                <span className="text-lg font-bold text-red-600">{metrics.cancelledTrips}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Revenue per Trip</span>
                <span className="text-lg font-bold">
                  ${metrics.totalTrips > 0 ? (metrics.totalRevenue / metrics.totalTrips).toFixed(2) : "0.00"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Passenger Insights</CardTitle>
          <CardDescription>Key insights about passenger behavior</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground mb-2">Customer Loyalty</div>
              <div className="text-xl font-bold">
                {metrics.avgTripsPerPassenger > 3 ? "High" : metrics.avgTripsPerPassenger > 1.5 ? "Medium" : "Low"}
              </div>
              <div className="text-xs text-muted-foreground">Based on repeat usage</div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground mb-2">Service Quality</div>
              <div className="text-xl font-bold">
                {metrics.cancellationRate < 10
                  ? "Excellent"
                  : metrics.cancellationRate < 20
                    ? "Good"
                    : "Needs Improvement"}
              </div>
              <div className="text-xs text-muted-foreground">Based on cancellation rate</div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground mb-2">Market Penetration</div>
              <div className="text-xl font-bold">
                {metrics.totalPassengers > 100 ? "Strong" : metrics.totalPassengers > 50 ? "Growing" : "Emerging"}
              </div>
              <div className="text-xs text-muted-foreground">Based on passenger count</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
