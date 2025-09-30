"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AgentOverview } from "@/components/dashboard/agent-overview"
import { AgentAssessments } from "@/components/calls/agent-assessments"
import { AgentReviews } from "@/components/reviews/agent-reviews"
import { AgentFeedback } from "@/components/feedback/agent-feedback"
import type { AuthUser } from "@/lib/auth"

interface AgentDashboardProps {
  user: AuthUser
}

export function AgentDashboard({ user }: AgentDashboardProps) {
  const [assessments, setAssessments] = useState([])
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token")
      const [assessmentsRes, assignmentsRes] = await Promise.all([
        fetch("/api/assessments/my-assessments", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/performance/my-assignments", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const assessmentsData = await assessmentsRes.json()
      const assignmentsData = await assignmentsRes.json()

      if (assessmentsData.success) setAssessments(assessmentsData.assessments)
      if (assignmentsData.success) setAssignments(assignmentsData.assignments)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading dashboard...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Agent Dashboard</h2>
        <p className="text-muted-foreground">View your assessments, performance reviews, and provide feedback.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="assessments">Call Assessments</TabsTrigger>
          <TabsTrigger value="reviews">Performance Reviews</TabsTrigger>
          <TabsTrigger value="feedback">Submit Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <AgentOverview user={user} />
        </TabsContent>

        <TabsContent value="assessments">
          <AgentAssessments user={user} />
        </TabsContent>

        <TabsContent value="reviews">
          <AgentReviews user={user} />
        </TabsContent>

        <TabsContent value="feedback">
          <AgentFeedback user={user} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
