"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RiderManagement } from "./rider-management"
import { TripAnalytics } from "./trip-analytics"
import { DriverMetrics } from "./driver-metrics"
import { PassengerMetrics } from "./passenger-metrics"
import { SummaryReports } from "./summary-reports"
import { Car, Users, MapPin, TrendingUp, FileText, UserCheck } from "lucide-react"

interface RideDashboardProps {
  userRole: string
}

export function RideDashboard({ userRole }: RideDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [stats, setStats] = useState({
    totalDrivers: 0,
    totalTrips: 0,
    totalRevenue: 0,
    activeDrivers: 0,
  })

  useEffect(() => {
    fetchOverviewStats()
  }, [])

  const fetchOverviewStats = async () => {
    try {
      const response = await fetch("/api/ride-hailing/overview")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Error fetching overview stats:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Ride Hailing Dashboard</h2>
          <p className="text-muted-foreground">Manage your transportation platform and track performance</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="riders">Riders</TabsTrigger>
          <TabsTrigger value="trips">Trips</TabsTrigger>
          <TabsTrigger value="drivers">Drivers</TabsTrigger>
          <TabsTrigger value="passengers">Passengers</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Drivers</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalDrivers}</div>
                <p className="text-xs text-muted-foreground">{stats.activeDrivers} active today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalTrips}</div>
                <p className="text-xs text-muted-foreground">All time completed trips</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Gross revenue from all trips</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Good</div>
                <p className="text-xs text-muted-foreground">System operating normally</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and management options</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <button
                onClick={() => setActiveTab("riders")}
                className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Users className="h-5 w-5" />
                <span>Manage Riders</span>
              </button>
              <button
                onClick={() => setActiveTab("trips")}
                className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <MapPin className="h-5 w-5" />
                <span>View Trips</span>
              </button>
              <button
                onClick={() => setActiveTab("reports")}
                className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FileText className="h-5 w-5" />
                <span>Generate Reports</span>
              </button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="riders">
          <RiderManagement userRole={userRole} />
        </TabsContent>

        <TabsContent value="trips">
          <TripAnalytics userRole={userRole} />
        </TabsContent>

        <TabsContent value="drivers">
          <DriverMetrics userRole={userRole} />
        </TabsContent>

        <TabsContent value="passengers">
          <PassengerMetrics userRole={userRole} />
        </TabsContent>

        <TabsContent value="reports">
          <SummaryReports userRole={userRole} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
