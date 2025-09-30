"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Pause, Star, FileAudio, Search } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface CallAssessmentProps {
  user: AuthUser
}

interface CallRecording {
  id: string
  callId: string
  agentName: string
  fileName: string
  duration: string
  callDate: string
  category: string
  status: "pending" | "assessed" | "reviewed"
  score?: number
}

interface AssessmentCriteria {
  id: string
  name: string
  description: string
  type: "rating" | "checkbox" | "text"
  weight: number
}

export function CallAssessment({ user }: CallAssessmentProps) {
  const [recordings, setRecordings] = useState<CallRecording[]>([])
  const [selectedRecording, setSelectedRecording] = useState<CallRecording | null>(null)
  const [criteria, setCriteria] = useState<AssessmentCriteria[]>([])
  const [assessment, setAssessment] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    fetchRecordings()
    fetchCriteria()
  }, [])

  const fetchRecordings = async () => {
    try {
      // Mock data for preview
      const mockRecordings: CallRecording[] = [
        {
          id: "1",
          callId: "CALL-001",
          agentName: "John Smith",
          fileName: "call_001.mp3",
          duration: "05:30",
          callDate: "2024-01-15",
          category: "support",
          status: "pending",
        },
        {
          id: "2",
          callId: "CALL-002",
          agentName: "Sarah Johnson",
          fileName: "call_002.mp3",
          duration: "03:45",
          callDate: "2024-01-14",
          category: "sales",
          status: "assessed",
          score: 85,
        },
        {
          id: "3",
          callId: "CALL-003",
          agentName: "Mike Davis",
          fileName: "call_003.mp3",
          duration: "07:20",
          callDate: "2024-01-13",
          category: "complaint",
          status: "pending",
        },
      ]
      setRecordings(mockRecordings)
    } catch (error) {
      console.error("Failed to fetch recordings:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCriteria = async () => {
    try {
      // Mock assessment criteria
      const mockCriteria: AssessmentCriteria[] = [
        {
          id: "1",
          name: "Communication Skills",
          description: "Clarity, tone, and professionalism",
          type: "rating",
          weight: 3,
        },
        {
          id: "2",
          name: "Problem Resolution",
          description: "Ability to resolve customer issues",
          type: "rating",
          weight: 4,
        },
        {
          id: "3",
          name: "Product Knowledge",
          description: "Understanding of products and services",
          type: "rating",
          weight: 3,
        },
        {
          id: "4",
          name: "Call Etiquette",
          description: "Professional greeting and closing",
          type: "checkbox",
          weight: 2,
        },
      ]
      setCriteria(mockCriteria)
    } catch (error) {
      console.error("Failed to fetch criteria:", error)
    }
  }

  const filteredRecordings = recordings.filter((recording) => {
    const matchesSearch =
      recording.callId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recording.agentName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "all" || recording.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const handleAssessmentChange = (criteriaId: string, value: any) => {
    setAssessment((prev) => ({
      ...prev,
      [criteriaId]: value,
    }))
  }

  const calculateScore = () => {
    let totalScore = 0
    let totalWeight = 0

    criteria.forEach((criterion) => {
      const value = assessment[criterion.id]
      if (value !== undefined) {
        if (criterion.type === "rating") {
          totalScore += (value / 5) * criterion.weight * 20
          totalWeight += criterion.weight
        } else if (criterion.type === "checkbox") {
          totalScore += value ? criterion.weight * 20 : 0
          totalWeight += criterion.weight
        }
      }
    })

    return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0
  }

  const saveAssessment = async () => {
    if (!selectedRecording) return

    try {
      const score = calculateScore()
      // Here you would save to the database
      console.log("Saving assessment:", {
        recordingId: selectedRecording.id,
        assessment,
        score,
      })

      // Update local state
      setRecordings((prev) =>
        prev.map((r) => (r.id === selectedRecording.id ? { ...r, status: "assessed", score } : r)),
      )

      setSelectedRecording(null)
      setAssessment({})
    } catch (error) {
      console.error("Failed to save assessment:", error)
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Call Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by call ID or agent name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="assessed">Assessed</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </div>

          <Tabs defaultValue="recordings" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="recordings">Call Recordings</TabsTrigger>
              <TabsTrigger value="assessment" disabled={!selectedRecording}>
                Assessment {selectedRecording && `- ${selectedRecording.callId}`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="recordings" className="space-y-4">
              {filteredRecordings.map((recording) => (
                <Card key={recording.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <FileAudio className="h-8 w-8 text-blue-600" />
                        <div>
                          <h3 className="font-medium">{recording.callId}</h3>
                          <p className="text-sm text-gray-600">Agent: {recording.agentName}</p>
                          <p className="text-sm text-gray-500">
                            {recording.callDate} • {recording.duration} • {recording.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          variant={
                            recording.status === "pending"
                              ? "secondary"
                              : recording.status === "assessed"
                                ? "default"
                                : "outline"
                          }
                        >
                          {recording.status}
                        </Badge>
                        {recording.score && <Badge variant="outline">Score: {recording.score}%</Badge>}
                        <Button
                          size="sm"
                          onClick={() => setSelectedRecording(recording)}
                          disabled={recording.status === "assessed"}
                        >
                          {recording.status === "assessed" ? "View" : "Assess"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredRecordings.length === 0 && (
                <div className="text-center py-8 text-gray-500">No recordings found matching your criteria.</div>
              )}
            </TabsContent>

            <TabsContent value="assessment" className="space-y-6">
              {selectedRecording && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle>Call Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Call ID</label>
                          <p>{selectedRecording.callId}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Agent</label>
                          <p>{selectedRecording.agentName}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Duration</label>
                          <p>{selectedRecording.duration}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Category</label>
                          <p className="capitalize">{selectedRecording.category}</p>
                        </div>
                      </div>

                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Audio Player</span>
                          <Button variant="outline" size="sm" onClick={() => setIsPlaying(!isPlaying)}>
                            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            {isPlaying ? "Pause" : "Play"}
                          </Button>
                        </div>
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: "30%" }}></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Assessment Criteria</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {criteria.map((criterion) => (
                        <div key={criterion.id} className="space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">{criterion.name}</h4>
                              <p className="text-sm text-gray-600">{criterion.description}</p>
                            </div>
                            <Badge variant="outline">Weight: {criterion.weight}</Badge>
                          </div>

                          {criterion.type === "rating" && (
                            <div className="flex space-x-2">
                              {[1, 2, 3, 4, 5].map((rating) => (
                                <button
                                  key={rating}
                                  onClick={() => handleAssessmentChange(criterion.id, rating)}
                                  className={`p-1 ${
                                    assessment[criterion.id] >= rating ? "text-yellow-500" : "text-gray-300"
                                  }`}
                                >
                                  <Star className="h-6 w-6 fill-current" />
                                </button>
                              ))}
                              <span className="ml-2 text-sm text-gray-600">{assessment[criterion.id] || 0}/5</span>
                            </div>
                          )}

                          {criterion.type === "checkbox" && (
                            <label className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={assessment[criterion.id] || false}
                                onChange={(e) => handleAssessmentChange(criterion.id, e.target.checked)}
                                className="rounded"
                              />
                              <span>Criteria met</span>
                            </label>
                          )}
                        </div>
                      ))}

                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-medium">Overall Score:</span>
                          <span className="text-2xl font-bold text-blue-600">{calculateScore()}%</span>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSelectedRecording(null)
                            setAssessment({})
                          }}
                        >
                          Cancel
                        </Button>
                        <Button onClick={saveAssessment}>Save Assessment</Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
