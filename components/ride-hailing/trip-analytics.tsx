"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ChartComponent } from "@/components/chart-component"
import { MapPin, Clock, DollarSign, TrendingUp, Download } from "lucide-react"

interface Trip {
  trip_id: string
  driver_id: string
  driver_name: string
  user_id: string
  value_of_rides: number
  trip_distance: number
  trip_wait_time: number
  trip_total_time: number
  company_commision: number
  district: string
  date: string
  status: string
  cat_name: string
  trip_type: string
}

interface TripAnalyticsProps {
  userRole: string
}

export function TripAnalytics({ userRole }: TripAnalyticsProps) {
  const [trips, setTrips] = useState<Trip[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedDateFilter, setSelectedDateFilter] = useState("last_7_days")
  const [districts, setDistricts] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({
    totalTrips: 0,
    completedTrips: 0,
    cancelledTrips: 0,
    totalRevenue: 0,
    avgTripDistance: 0,
    avgTripTime: 0,
  })

  useEffect(() => {
    fetchTrips()
    fetchDistricts()
  }, [selectedDistrict, selectedDateFilter])

  const fetchTrips = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/trips?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTrips(data.trips || [])
        calculateStats(data.trips || [])
        generateChartData(data.trips || [])
      }
    } catch (error) {
      console.error("Error fetching trips:", error)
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

  const calculateStats = (tripsData: Trip[]) => {
    const completedTrips = tripsData.filter((trip) => trip.status === "completed")
    const cancelledTrips = tripsData.filter((trip) => trip.status === "cancelled")

    const totalRevenue = completedTrips.reduce((sum, trip) => sum + (trip.value_of_rides || 0), 0)
    const avgDistance =
      completedTrips.length > 0
        ? completedTrips.reduce((sum, trip) => sum + (trip.trip_distance || 0), 0) / completedTrips.length
        : 0
    const avgTime =
      completedTrips.length > 0
        ? completedTrips.reduce((sum, trip) => sum + (trip.trip_total_time || 0), 0) / completedTrips.length
        : 0

    setStats({
      totalTrips: tripsData.length,
      completedTrips: completedTrips.length,
      cancelledTrips: cancelledTrips.length,
      totalRevenue,
      avgTripDistance: avgDistance,
      avgTripTime: avgTime,
    })
  }

  const generateChartData = (tripsData: Trip[]) => {
    const dailyStats = tripsData.reduce((acc: any, trip) => {
      const date = trip.date
      if (!acc[date]) {
        acc[date] = {
          date,
          trips: 0,
          revenue: 0,
          distance: 0,
        }
      }

      if (trip.status === "completed") {
        acc[date].trips += 1
        acc[date].revenue += trip.value_of_rides || 0
        acc[date].distance += trip.trip_distance || 0
      }

      return acc
    }, {})

    const chartData = Object.values(dailyStats).sort(
      (a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    )

    setChartData(chartData)
  }

  const exportData = async () => {
    try {
      const params = new URLSearchParams({
        district: selectedDistrict,
        date_filter: selectedDateFilter,
      })

      const response = await fetch(`/api/ride-hailing/export-trips?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.style.display = "none"
        a.href = url
        a.download = `trip_analytics_${new Date().toISOString().split("T")[0]}.csv`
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
            <MapPin className="h-5 w-5" />
            <span>Trip Analytics</span>
          </CardTitle>
          <CardDescription>Analyze trip patterns, performance, and revenue metrics</CardDescription>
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
            <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTrips}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedTrips} completed, {stats.cancelledTrips} cancelled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From completed trips</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Distance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgTripDistance.toFixed(1)} km</div>
            <p className="text-xs text-muted-foreground">Per completed trip</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgTripTime.toFixed(0)} min</div>
            <p className="text-xs text-muted-foreground">Per completed trip</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trip Trends</CardTitle>
          <CardDescription>Daily trip volume, revenue, and distance trends</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartComponent
            data={chartData}
            type="line"
            xKey="date"
            yKeys={[
              { key: "trips", name: "Trips", color: "#8884d8" },
              { key: "revenue", name: "Revenue ($)", color: "#82ca9d" },
              { key: "distance", name: "Distance (km)", color: "#ffc658" },
            ]}
            height={300}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Trips</CardTitle>
          <CardDescription>Latest trip activity</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading trips...</div>
          ) : trips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No trips found for the selected criteria</div>
          ) : (
            <div className="space-y-4">
              {trips.slice(0, 10).map((trip) => (
                <div key={trip.trip_id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{trip.trip_id}</span>
                      <Badge variant={trip.status === "completed" ? "default" : "secondary"}>{trip.status}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {trip.driver_name} • {trip.date} • {trip.cat_name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">${trip.value_of_rides?.toFixed(2) || "0.00"}</div>
                    <div className="text-sm text-muted-foreground">
                      {trip.trip_distance?.toFixed(1) || "0.0"} km • {trip.trip_total_time?.toFixed(0) || "0"} min
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
