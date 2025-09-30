"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Search, Edit, Trash2, Mail, Phone, User } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface AgentManagementProps {
  user: AuthUser
}

interface Agent {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: string
  status: "active" | "inactive"
  hireDate: string
  lastLogin?: string
  performanceScore?: number
  totalCalls: number
  averageScore: number
}

export function AgentManagement({ user }: AgentManagementProps) {
  const [agents, setAgents] = useState<Agent[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchAgents()
  }, [])

  const fetchAgents = async () => {
    try {
      // Mock data for preview
      const mockAgents: Agent[] = [
        {
          id: "1",
          firstName: "John",
          lastName: "Smith",
          email: "john.smith@company.com",
          phone: "+1-555-0101",
          role: "agent",
          status: "active",
          hireDate: "2023-06-15",
          lastLogin: "2024-01-15T10:30:00Z",
          totalCalls: 45,
          averageScore: 87,
        },
        {
          id: "2",
          firstName: "Sarah",
          lastName: "Johnson",
          email: "sarah.johnson@company.com",
          phone: "+1-555-0102",
          role: "agent",
          status: "active",
          hireDate: "2023-08-20",
          lastLogin: "2024-01-14T16:45:00Z",
          totalCalls: 38,
          averageScore: 92,
        },
        {
          id: "3",
          firstName: "Mike",
          lastName: "Davis",
          email: "mike.davis@company.com",
          phone: "+1-555-0103",
          role: "agent",
          status: "active",
          hireDate: "2023-04-10",
          lastLogin: "2024-01-13T09:20:00Z",
          totalCalls: 52,
          averageScore: 85,
        },
        {
          id: "4",
          firstName: "Emily",
          lastName: "Wilson",
          email: "emily.wilson@company.com",
          role: "agent",
          status: "inactive",
          hireDate: "2023-09-05",
          totalCalls: 23,
          averageScore: 78,
        },
      ]
      setAgents(mockAgents)
    } catch (error) {
      console.error("Failed to fetch agents:", error)
      setError("Failed to load agents")
    } finally {
      setLoading(false)
    }
  }

  const filteredAgents = agents.filter((agent) => {
    const fullName = `${agent.firstName} ${agent.lastName}`.toLowerCase()
    const email = agent.email.toLowerCase()
    const search = searchTerm.toLowerCase()
    return fullName.includes(search) || email.includes(search)
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatLastLogin = (timestamp?: string) => {
    if (!timestamp) return "Never"
    const date = new Date(timestamp)
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const handleAddAgent = () => {
    // This would open a modal or navigate to add agent form
    console.log("Adding new agent")
  }

  const handleEditAgent = (agentId: string) => {
    // This would open edit modal
    console.log("Editing agent:", agentId)
  }

  const handleDeleteAgent = (agentId: string) => {
    // This would show confirmation dialog
    console.log("Deleting agent:", agentId)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Agent Management</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-between items-center mb-6">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search agents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button onClick={handleAddAgent}>
              <Plus className="h-4 w-4 mr-2" />
              Add Agent
            </Button>
          </div>

          {/* Summary Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{agents.length}</div>
              <div className="text-sm text-blue-600">Total Agents</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {agents.filter((a) => a.status === "active").length}
              </div>
              <div className="text-sm text-green-600">Active</div>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {Math.round(agents.reduce((sum, a) => sum + a.averageScore, 0) / agents.length) || 0}%
              </div>
              <div className="text-sm text-yellow-600">Avg Score</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {agents.reduce((sum, a) => sum + a.totalCalls, 0)}
              </div>
              <div className="text-sm text-purple-600">Total Calls</div>
            </div>
          </div>

          {/* Agents Table */}
          <div className="space-y-4">
            {filteredAgents.map((agent) => (
              <Card key={agent.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">
                          {agent.firstName} {agent.lastName}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-1" />
                            {agent.email}
                          </div>
                          {agent.phone && (
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-1" />
                              {agent.phone}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          <span>Hired: {formatDate(agent.hireDate)}</span>
                          <span>Last Login: {formatLastLogin(agent.lastLogin)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{agent.totalCalls} calls</div>
                        <div className="text-sm text-gray-600">Avg: {agent.averageScore}%</div>
                      </div>
                      <Badge variant={agent.status === "active" ? "default" : "secondary"}>{agent.status}</Badge>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="outline" onClick={() => handleEditAgent(agent.id)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDeleteAgent(agent.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredAgents.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "No agents found matching your search." : "No agents found."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
