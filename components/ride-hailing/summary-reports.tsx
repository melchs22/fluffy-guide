"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartComponent } from "@/components/chart-component"
import { FileText, Download, TrendingUp, DollarSign, Users, Car } from "lucide-react"

interface DistrictMetric {
  district: string
  total_trips: number
  total_revenue: number
  company_revenue: number
  driver_earnings: number
  avg_trip_distance: number
  avg_trip_time: number
  total_drivers: number
  total_passengers: number
  cancelled_trips: number
  cancellation_rate: number
}

interface SummaryReportsProps {
  userRole: string
}

export function SummaryReports({ userRole }: SummaryReportsProps) {
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedDateFilter, setSelectedDateFilter] = useState("last_7_days")
  const [districts, setDistricts] = useState<string[]>([])
  const [districtMetrics, setDistrictMetrics] = useState<DistrictMetric[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [overallStats, setOverallStats] = useState({
    totalTrips: 0,
    totalRevenue: 0,
    companyRevenue: 0,
    driverEarnings: 0,
    avgTripDistance: 0,
    avgTripTime: 0,
    totalDrivers: 0,
    totalPassengers: 0,
    cancelledTrips: 0,
    cancellationRate: 0,
  })

  useEffect(() => {
    fetchSummaryReports()
    fetchDistricts()
  }, [selectedDistrict, selectedDateFilter])

  const fetchSummaryReports = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/summary-reports?${params}`)
      if (response.ok) {
        const data = await response.json()
        setDistrictMetrics(data.district_metrics || [])
        setOverallStats({
          totalTrips: data.total_trips || 0,
          totalRevenue: data.total_revenue || 0,
          companyRevenue: data.company_revenue || 0,
          driverEarnings: data.driver_earnings || 0,
          avgTripDistance: data.avg_trip_distance || 0,
          avgTripTime: data.avg_trip_time || 0,
          totalDrivers: data.total_drivers || 0,
          totalPassengers: data.total_passengers || 0,
          cancelledTrips: data.cancelled_trips || 0,
          cancellationRate: data.cancellation_rate || 0,
        })

        // Generate chart data
        const chartData =
          data.district_metrics?.map((metric: DistrictMetric) => ({
            district: metric.district,
            trips: metric.total_trips,
            revenue: metric.total_revenue,
            drivers: metric.total_drivers,
          })) || []
        setChartData(chartData)
      }
    } catch (error) {
      console.error("Error fetching summary reports:", error)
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

  const exportSummaryReport = async () => {
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/export-summary-report?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.style.display = "none"
        a.href = url
        a.download = `summary_report_${new Date().toISOString().split("T")[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("Error exporting summary report:", error)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Summary Reports</span>
          </CardTitle>
          <CardDescription>Comprehensive overview of platform performance and district comparisons</CardDescription>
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

            <Button onClick={exportSummaryReport} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Overall Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Performance</CardTitle>
          <CardDescription>Key metrics across the entire platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Total Trips</span>
              </div>
              <div className="text-2xl font-bold">{overallStats.totalTrips}</div>
              <div className="text-xs text-muted-foreground">
                {overallStats.cancelledTrips} cancelled ({overallStats.cancellationRate}%)
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Total Revenue</span>
              </div>
              <div className="text-2xl font-bold">${overallStats.totalRevenue}</div>
              <div className="text-xs text-muted-foreground">
                Company: ${overallStats.companyRevenue} | Drivers: ${overallStats.driverEarnings}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Active Drivers</span>
              </div>
              <div className="text-2xl font-bold">{overallStats.totalDrivers}</div>
              <div className="text-xs text-muted-foreground">
                Avg {overallStats.avgTripDistance} km, {overallStats.avgTripTime} min per trip
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Total Passengers</span>
              </div>
              <div className="text-2xl font-bold">{overallStats.totalPassengers}</div>
              <div className="text-xs text-muted-foreground">Unique users served</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* District Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>District Performance Comparison</CardTitle>
          <CardDescription>Compare trips, revenue, and drivers across districts</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartComponent
            data={chartData}
            type="bar"
            xKey="district"
            yKeys={[
              { key: "trips", name: "Trips", color: "#8884d8" },
              { key: "revenue", name: "Revenue ($)", color: "#82ca9d" },
              { key: "drivers", name: "Drivers", color: "#ffc658" },
            ]}
            height={300}
          />
        </CardContent>
      </Card>

      {/* District Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>District Breakdown</CardTitle>
          <CardDescription>Detailed metrics for each district</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading district data...</div>
          ) : districtMetrics.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No district data available for the selected period
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left">District</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Trips</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Revenue</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Drivers</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Passengers</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Avg Distance</th>
                    <th className="border border-gray-200 px-4 py-2 text-right">Cancel Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {districtMetrics.map((metric, index) => (
                    <tr key={metric.district} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="border border-gray-200 px-4 py-2 font-medium">{metric.district}</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">{metric.total_trips}</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">${metric.total_revenue}</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">{metric.total_drivers}</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">{metric.total_passengers}</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">{metric.avg_trip_distance} km</td>
                      <td className="border border-gray-200 px-4 py-2 text-right">{metric.cancellation_rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
