"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, Calendar, User, CheckCircle, Clock } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface AgentReviewsProps {
  user: AuthUser
}

interface Review {
  id: string
  formName: string
  managerName: string
  periodStart: string
  periodEnd: string
  status: "draft" | "submitted" | "acknowledged"
  submissionDate?: string
  acknowledgmentDate?: string
  score?: number
  responses?: { field: string; value: string }[]
}

export function AgentReviews({ user }: AgentReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      // Mock data for preview
      const mockReviews: Review[] = [
        {
          id: "1",
          formName: "Quarterly Performance Review",
          managerName: "Manager Smith",
          periodStart: "2024-01-01",
          periodEnd: "2024-03-31",
          status: "submitted",
          submissionDate: "2024-04-05",
          score: 87,
          responses: [
            { field: "Overall Performance", value: "4" },
            { field: "Communication Skills", value: "5" },
            { field: "Goals Achievement", value: "Met all quarterly targets successfully" },
          ],
        },
        {
          id: "2",
          formName: "Monthly Check-in",
          managerName: "Manager Johnson",
          periodStart: "2024-01-01",
          periodEnd: "2024-01-31",
          status: "acknowledged",
          submissionDate: "2024-02-01",
          acknowledgmentDate: "2024-02-03",
          score: 92,
        },
        {
          id: "3",
          formName: "Annual Review",
          managerName: "Manager Davis",
          periodStart: "2023-01-01",
          periodEnd: "2023-12-31",
          status: "draft",
        },
      ]
      setReviews(mockReviews)
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const acknowledgeReview = async (reviewId: string) => {
    try {
      // Here you would make an API call to acknowledge the review
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId
            ? { ...review, status: "acknowledged", acknowledgmentDate: new Date().toISOString().split("T")[0] }
            : review,
        ),
      )
    } catch (error) {
      console.error("Failed to acknowledge review:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "acknowledged":
        return "default"
      case "submitted":
        return "secondary"
      case "draft":
        return "outline"
      default:
        return "outline"
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 80) return "text-yellow-600"
    return "text-red-600"
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Performance Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium">{review.formName}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {review.managerName}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {review.periodStart} to {review.periodEnd}
                        </div>
                      </div>
                      {review.submissionDate && (
                        <p className="text-sm text-gray-500">Submitted: {review.submissionDate}</p>
                      )}
                      {review.acknowledgmentDate && (
                        <p className="text-sm text-gray-500">Acknowledged: {review.acknowledgmentDate}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getStatusColor(review.status)}>{review.status}</Badge>
                      {review.score && (
                        <Badge variant="outline">
                          <span className={getScoreColor(review.score)}>Score: {review.score}%</span>
                        </Badge>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setSelectedReview(review)}>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      {review.status === "submitted" && (
                        <Button size="sm" onClick={() => acknowledgeReview(review.id)}>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {reviews.length === 0 && (
              <div className="text-center py-8 text-gray-500">No performance reviews found.</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Details */}
      {selectedReview && (
        <Card>
          <CardHeader>
            <CardTitle>Review Details - {selectedReview.formName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Review Period</label>
                <p>
                  {selectedReview.periodStart} to {selectedReview.periodEnd}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Manager</label>
                <p>{selectedReview.managerName}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <Badge variant={getStatusColor(selectedReview.status)}>{selectedReview.status}</Badge>
              </div>
              {selectedReview.score && (
                <div>
                  <label className="text-sm font-medium">Overall Score</label>
                  <p className={`text-lg font-bold ${getScoreColor(selectedReview.score)}`}>{selectedReview.score}%</p>
                </div>
              )}
            </div>

            {selectedReview.responses && (
              <div>
                <h4 className="font-medium mb-4">Review Responses</h4>
                <div className="space-y-3">
                  {selectedReview.responses.map((response, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4">
                      <h5 className="font-medium text-sm">{response.field}</h5>
                      <p className="text-sm text-gray-700">{response.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedReview.status === "submitted" && (
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>This review has been submitted and is awaiting your acknowledgment.</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setSelectedReview(null)}>
                Close
              </Button>
              {selectedReview.status === "submitted" && (
                <Button onClick={() => acknowledgeReview(selectedReview.id)}>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Acknowledge Review
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
