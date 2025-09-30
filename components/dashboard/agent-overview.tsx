"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { FileAudio, Star, TrendingUp, Clock, Award, Target } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface AgentOverviewProps {
  user: AuthUser
}

interface AgentStats {
  totalCalls: number
  averageScore: number
  pendingReviews: number
  completedAssessments: number
  monthlyGoal: number
  monthlyProgress: number
}

interface RecentAssessment {
  id: string
  callId: string
  score: number
  date: string
  feedback?: string
}

export function AgentOverview({ user }: AgentOverviewProps) {
  const [stats, setStats] = useState<AgentStats>({
    totalCalls: 0,
    averageScore: 0,
    pendingReviews: 0,
    completedAssessments: 0,
    monthlyGoal: 0,
    monthlyProgress: 0,
  })
  const [recentAssessments, setRecentAssessments] = useState<RecentAssessment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAgentData()
  }, [])

  const fetchAgentData = async () => {
    try {
      // Mock data for preview
      const mockStats: AgentStats = {
        totalCalls: 45,
        averageScore: 87,
        pendingReviews: 2,
        completedAssessments: 38,
        monthlyGoal: 50,
        monthlyProgress: 45,
      }

      const mockAssessments: RecentAssessment[] = [
        {
          id: "1",
          callId: "CALL-001",
          score: 92,
          date: "2024-01-15",
          feedback: "Excellent communication and problem resolution",
        },
        {
          id: "2",
          callId: "CALL-002",
          score: 85,
          date: "2024-01-14",
          feedback: "Good performance, minor improvement needed in product knowledge",
        },
        {
          id: "3",
          callId: "CALL-003",
          score: 88,
          date: "2024-01-13",
        },
      ]

      setStats(mockStats)
      setRecentAssessments(mockAssessments)
    } catch (error) {
      console.error("Failed to fetch agent data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 80) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 90) return "default"
    if (score >= 80) return "secondary"
    return "destructive"
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {user.firstName}!</h2>
              <p className="text-gray-600">Here's your performance overview</p>
            </div>
            <Award className="h-12 w-12 text-blue-600" />
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <div className={`text-2xl font-bold ${getScoreColor(stats.averageScore)}`}>{stats.averageScore}%</div>
            <p className="text-xs text-muted-foreground">Performance rating</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Assessments</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedAssessments}</div>
            <p className="text-xs text-muted-foreground">Out of {stats.totalCalls} calls</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingReviews}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Goal Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Monthly Goal Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Calls Completed</span>
              <span>
                {stats.monthlyProgress} / {stats.monthlyGoal}
              </span>
            </div>
            <Progress value={(stats.monthlyProgress / stats.monthlyGoal) * 100} className="h-3" />
            <p className="text-xs text-gray-600">
              {stats.monthlyGoal - stats.monthlyProgress} calls remaining to reach your monthly goal
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Assessments */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Call Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentAssessments.map((assessment) => (
              <div key={assessment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{assessment.callId}</h4>
                    <Badge variant={getScoreBadgeVariant(assessment.score)}>{assessment.score}%</Badge>
                  </div>
                  <p className="text-sm text-gray-600">{assessment.date}</p>
                  {assessment.feedback && <p className="text-sm text-gray-700 mt-1">{assessment.feedback}</p>}
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${getScoreColor(assessment.score)}`}>{assessment.score}%</div>
                </div>
              </div>
            ))}

            {recentAssessments.length === 0 && (
              <div className="text-center py-8 text-gray-500">No recent assessments found.</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Performance Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Breakdown</CardTitle>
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
              <span>85%</span>
            </div>
            <Progress value={85} className="h-2" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Product Knowledge</span>
              <span>82%</span>
            </div>
            <Progress value={82} className="h-2" />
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
    </div>
  )
}
