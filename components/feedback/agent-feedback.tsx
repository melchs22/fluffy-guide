"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Plus, Send, Calendar } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface AgentFeedbackProps {
  user: AuthUser
}

interface Feedback {
  id: string
  relatedToType: "assessment" | "review"
  relatedToId: string
  relatedToTitle: string
  content: string
  createdAt: string
  status: "pending" | "acknowledged"
}

export function AgentFeedback({ user }: AgentFeedbackProps) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [newFeedback, setNewFeedback] = useState("")
  const [selectedType, setSelectedType] = useState<"assessment" | "review">("assessment")
  const [selectedItem, setSelectedItem] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchFeedbacks()
  }, [])

  const fetchFeedbacks = async () => {
    try {
      // Mock data for preview
      const mockFeedbacks: Feedback[] = [
        {
          id: "1",
          relatedToType: "assessment",
          relatedToId: "1",
          relatedToTitle: "CALL-001 Assessment",
          content:
            "Thank you for the positive feedback on my communication skills. I will continue to work on improving my product knowledge as suggested.",
          createdAt: "2024-01-15T10:30:00Z",
          status: "acknowledged",
        },
        {
          id: "2",
          relatedToType: "review",
          relatedToId: "1",
          relatedToTitle: "Quarterly Performance Review",
          content:
            "I appreciate the comprehensive review. Could you provide more specific examples of areas where I can improve my problem-solving approach?",
          createdAt: "2024-01-10T14:20:00Z",
          status: "pending",
        },
      ]
      setFeedbacks(mockFeedbacks)
    } catch (error) {
      console.error("Failed to fetch feedbacks:", error)
    } finally {
      setLoading(false)
    }
  }

  const submitFeedback = async () => {
    if (!newFeedback.trim() || !selectedItem) return

    setSubmitting(true)
    try {
      // Here you would make an API call to submit feedback
      const newFeedbackItem: Feedback = {
        id: Date.now().toString(),
        relatedToType: selectedType,
        relatedToId: selectedItem,
        relatedToTitle: `${selectedType === "assessment" ? "Assessment" : "Review"} - ${selectedItem}`,
        content: newFeedback,
        createdAt: new Date().toISOString(),
        status: "pending",
      }

      setFeedbacks((prev) => [newFeedbackItem, ...prev])
      setNewFeedback("")
      setSelectedItem("")
      setSuccess("Feedback submitted successfully!")

      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Failed to submit feedback:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      {/* Submit New Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plus className="h-5 w-5 mr-2" />
            Submit Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {success && (
            <Alert className="bg-green-50 text-green-800 border-green-200">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Feedback Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as "assessment" | "review")}
                className="w-full px-3 py-2 border rounded-md mt-1"
              >
                <option value="assessment">Call Assessment</option>
                <option value="review">Performance Review</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Related Item</label>
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="w-full px-3 py-2 border rounded-md mt-1"
              >
                <option value="">Select an item</option>
                {selectedType === "assessment" ? (
                  <>
                    <option value="CALL-001">CALL-001 Assessment</option>
                    <option value="CALL-002">CALL-002 Assessment</option>
                    <option value="CALL-003">CALL-003 Assessment</option>
                  </>
                ) : (
                  <>
                    <option value="Q1-2024">Quarterly Review Q1 2024</option>
                    <option value="Jan-2024">Monthly Review Jan 2024</option>
                    <option value="Annual-2023">Annual Review 2023</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Your Feedback</label>
            <textarea
              value={newFeedback}
              onChange={(e) => setNewFeedback(e.target.value)}
              placeholder="Share your thoughts, questions, or concerns..."
              className="w-full px-3 py-2 border rounded-md mt-1 h-24 resize-none"
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={submitFeedback} disabled={!newFeedback.trim() || !selectedItem || submitting}>
              <Send className="h-4 w-4 mr-2" />
              {submitting ? "Submitting..." : "Submit Feedback"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Feedback History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Feedback History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {feedbacks.map((feedback) => (
              <Card key={feedback.id} className="border-l-4 border-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium">{feedback.relatedToTitle}</h4>
                        <Badge variant={feedback.status === "acknowledged" ? "default" : "secondary"}>
                          {feedback.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{feedback.content}</p>
                      <div className="flex items-center text-xs text-gray-500">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatDate(feedback.createdAt)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {feedbacks.length === 0 && <div className="text-center py-8 text-gray-500">No feedback submitted yet.</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
