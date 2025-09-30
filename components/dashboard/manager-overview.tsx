"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Users, FileAudio, Star, TrendingUp, Clock, CheckCircle } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface ManagerOverviewProps {
  user: AuthUser
}

interface OverviewStats {
  totalAgents: number
  totalCalls: number
  pendingAssessments: number
  averageScore: number
  completedReviews: number
  pendingReviews: number
}

interface RecentActivity {
  id: string
  type: "call_uploaded" | "assessment_completed" | "review_submitted"
  description: string
  timestamp: string
  agent?: string
}

export function ManagerOverview({ user }: ManagerOverviewProps) {
  const [stats, setStats] = useState<OverviewStats>({
    totalAgents: 0,
    totalCalls: 0,
    pendingAssessments: 0,
    averageScore: 0,
    completedReviews: 0,
    pendingReviews: 0,
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOverviewData()
  }, [])

  const fetchOverviewData = async () => {
    try {
      // Mock data for preview
      const mockStats: OverviewStats = {
        totalAgents: 12,
        totalCalls: 156,
        pendingAssessments: 8,
        averageScore: 87.5,
        completedReviews: 24,
        pendingReviews: 3,
      }

      const mockActivity: RecentActivity[] = [
        {
          id: "1",
          type: "call_uploaded",
          description: "New call recording uploaded",
          timestamp: "2024-01-15T10:30:00Z",
          agent: "John Smith",
        },
        {
          id: "2",
          type: "assessment_completed",
          description: "Call assessment completed with score 92%",
          timestamp: "2024-01-15T09:15:00Z",
          agent: "Sarah Johnson",
        },
        {
          id: "3",
          type: "review_submitted",
          description: "Quarterly performance review submitted",
          timestamp: "2024-01-14T16:45:00Z",
          agent: "Mike Davis",
        },
        {
          id: "4",
          type: "call_uploaded",
          description: "New call recording uploaded",
          timestamp: "2024-01-14T14:20:00Z",
          agent: "Emily Wilson",
        },
      ]

      setStats(mockStats)
      setRecentActivity(mockActivity)
    } catch (error) {
      console.error("Failed to fetch overview data:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "call_uploaded":
        return <FileAudio className="h-4 w-4 text-blue-600" />
      case "assessment_completed":
        return <Star className="h-4 w-4 text-yellow-600" />
      case "review_submitted":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAgents}</div>
            <p className="text-xs text-muted-foreground">Active team members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
            <FileAudio className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCalls}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageScore}%</div>
            <p className="text-xs text-muted-foreground">Team performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Assessments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingAssessments}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Reviews</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedReviews}</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingReviews}</div>
            <p className="text-xs text-muted-foreground">Need completion</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Communication Skills</span>
                <span>89%</span>
              </div>
              <Progress value={89} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Problem Resolution</span>
                <span>92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Product Knowledge</span>
                <span>85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Call Etiquette</span>
                <span>94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="mt-1">{getActivityIcon(activity.type)}</div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{activity.description}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      {activity.agent && <span>{activity.agent}</span>}
                      <span>•</span>
                      <span>{formatTimestamp(activity.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <FileAudio className="h-8 w-8 text-blue-600 mb-2" />
              <h3 className="font-medium">Upload Calls</h3>
              <p className="text-sm text-gray-600">Upload new call recordings for assessment</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <Star className="h-8 w-8 text-yellow-600 mb-2" />
              <h3 className="font-medium">Assess Calls</h3>
              <p className="text-sm text-gray-600">Review and score agent performance</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <CheckCircle className="h-8 w-8 text-green-600 mb-2" />
              <h3 className="font-medium">Create Review</h3>
              <p className="text-sm text-gray-600">Start a new performance review</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
