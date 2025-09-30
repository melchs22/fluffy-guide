"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CallUpload } from "@/components/calls/call-upload"
import { CallAssessment } from "@/components/calls/call-assessment"
import { PerformanceReviews } from "@/components/reviews/performance-reviews"
import { ManagerOverview } from "@/components/dashboard/manager-overview"
import { AgentManagement } from "@/components/users/agent-management"
import type { AuthUser } from "@/lib/auth"

interface ManagerDashboardProps {
  user: AuthUser
}

export function ManagerDashboard({ user }: ManagerDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Manager Dashboard</h2>
        <p className="text-muted-foreground">Manage your team, assess calls, and review agent performance.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="calls">Call Management</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="reviews">Performance Reviews</TabsTrigger>
          <TabsTrigger value="agents">Agent Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ManagerOverview user={user} />
        </TabsContent>

        <TabsContent value="calls">
          <CallUpload user={user} />
        </TabsContent>

        <TabsContent value="assessments">
          <CallAssessment user={user} />
        </TabsContent>

        <TabsContent value="reviews">
          <PerformanceReviews user={user} />
        </TabsContent>

        <TabsContent value="agents">
          <AgentManagement user={user} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
