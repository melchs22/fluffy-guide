"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FileAudio, Search, Eye, Star, Calendar } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface AgentAssessmentsProps {
  user: AuthUser
}

interface Assessment {
  id: string
  callId: string
  assessorName: string
  score: number
  date: string
  status: "completed" | "reviewed"
  feedback?: string
  criteria: {
    name: string
    score: number
    maxScore: number
  }[]
}

export function AgentAssessments({ user }: AgentAssessmentsProps) {
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssessments()
  }, [])

  const fetchAssessments = async () => {
    try {
      // Mock data for preview
      const mockAssessments: Assessment[] = [
        {
          id: "1",
          callId: "CALL-001",
          assessorName: "Manager Smith",
          score: 92,
          date: "2024-01-15",
          status: "completed",
          feedback: "Excellent communication skills and problem resolution. Keep up the great work!",
          criteria: [
            { name: "Communication Skills", score: 5, maxScore: 5 },
            { name: "Problem Resolution", score: 4, maxScore: 5 },
            { name: "Product Knowledge", score: 5, maxScore: 5 },
            { name: "Call Etiquette", score: 5, maxScore: 5 },
          ],
        },
        {
          id: "2",
          callId: "CALL-002",
          assessorName: "Manager Johnson",
          score: 85,
          date: "2024-01-14",
          status: "completed",
          feedback: "Good performance overall. Consider improving product knowledge for complex queries.",
          criteria: [
            { name: "Communication Skills", score: 4, maxScore: 5 },
            { name: "Problem Resolution", score: 4, maxScore: 5 },
            { name: "Product Knowledge", score: 3, maxScore: 5 },
            { name: "Call Etiquette", score: 5, maxScore: 5 },
          ],
        },
        {
          id: "3",
          callId: "CALL-003",
          assessorName: "Manager Davis",
          score: 88,
          date: "2024-01-13",
          status: "reviewed",
          criteria: [
            { name: "Communication Skills", score: 4, maxScore: 5 },
            { name: "Problem Resolution", score: 5, maxScore: 5 },
            { name: "Product Knowledge", score: 4, maxScore: 5 },
            { name: "Call Etiquette", score: 4, maxScore: 5 },
          ],
        },
      ]
      setAssessments(mockAssessments)
    } catch (error) {
      console.error("Failed to fetch assessments:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAssessments = assessments.filter(
    (assessment) =>
      assessment.callId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assessment.assessorName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
      <Card>
        <CardHeader>
          <CardTitle>My Call Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by call ID or assessor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredAssessments.map((assessment) => (
              <Card key={assessment.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <FileAudio className="h-8 w-8 text-blue-600" />
                      <div>
                        <h3 className="font-medium">{assessment.callId}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {assessment.date}
                          </div>
                          <span>Assessed by: {assessment.assessorName}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={assessment.status === "completed" ? "default" : "outline"}>
                        {assessment.status}
                      </Badge>
                      <Badge variant={getScoreBadgeVariant(assessment.score)}>{assessment.score}%</Badge>
                      <Button size="sm" variant="outline" onClick={() => setSelectedAssessment(assessment)}>
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredAssessments.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "No assessments found matching your search." : "No assessments found."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assessment Details Modal/Card */}
      {selectedAssessment && (
        <Card>
          <CardHeader>
            <CardTitle>Assessment Details - {selectedAssessment.callId}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Call ID</label>
                <p>{selectedAssessment.callId}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Assessor</label>
                <p>{selectedAssessment.assessorName}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Date</label>
                <p>{selectedAssessment.date}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Overall Score</label>
                <p className={`text-lg font-bold ${getScoreColor(selectedAssessment.score)}`}>
                  {selectedAssessment.score}%
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-4">Criteria Breakdown</h4>
              <div className="space-y-3">
                {selectedAssessment.criteria.map((criterion, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{criterion.name}</span>
                    <div className="flex items-center space-x-2">
                      <div className="flex">
                        {[...Array(criterion.maxScore)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < criterion.score ? "text-yellow-500 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {criterion.score}/{criterion.maxScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedAssessment.feedback && (
              <div>
                <h4 className="font-medium mb-2">Feedback</h4>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedAssessment.feedback}</p>
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setSelectedAssessment(null)}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
