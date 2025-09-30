"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserManagement } from "@/components/users/user-management"
import { SystemSettings } from "@/components/admin/system-settings"
import { AuditLogs } from "@/components/admin/audit-logs"
import type { AuthUser } from "@/lib/auth"

interface AdminDashboardProps {
  user: AuthUser
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
        <p className="text-muted-foreground">Manage users, system settings, and monitor system activity.</p>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="settings">System Settings</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UserManagement user={user} />
        </TabsContent>

        <TabsContent value="settings">
          <SystemSettings user={user} />
        </TabsContent>

        <TabsContent value="audit">
          <AuditLogs user={user} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
