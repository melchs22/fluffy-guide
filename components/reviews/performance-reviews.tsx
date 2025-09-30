"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Edit, Eye, Calendar, User } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface PerformanceReviewsProps {
  user: AuthUser
}

interface ReviewForm {
  id: string
  name: string
  description: string
  fields: ReviewField[]
  createdAt: string
}

interface ReviewField {
  id: string
  name: string
  type: "rating" | "text" | "checkbox" | "select"
  required: boolean
  options?: string[]
}

interface PerformanceReview {
  id: string
  formName: string
  agentName: string
  periodStart: string
  periodEnd: string
  status: "draft" | "submitted" | "acknowledged"
  submissionDate?: string
  score?: number
}

export function PerformanceReviews({ user }: PerformanceReviewsProps) {
  const [activeTab, setActiveTab] = useState("reviews")
  const [reviews, setReviews] = useState<PerformanceReview[]>([])
  const [forms, setForms] = useState<ReviewForm[]>([])
  const [selectedForm, setSelectedForm] = useState<ReviewForm | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReviews()
    fetchForms()
  }, [])

  const fetchReviews = async () => {
    try {
      // Mock data for preview
      const mockReviews: PerformanceReview[] = [
        {
          id: "1",
          formName: "Quarterly Performance Review",
          agentName: "John Smith",
          periodStart: "2024-01-01",
          periodEnd: "2024-03-31",
          status: "submitted",
          submissionDate: "2024-04-05",
          score: 87,
        },
        {
          id: "2",
          formName: "Monthly Check-in",
          agentName: "Sarah Johnson",
          periodStart: "2024-01-01",
          periodEnd: "2024-01-31",
          status: "draft",
        },
        {
          id: "3",
          formName: "Annual Review",
          agentName: "Mike Davis",
          periodStart: "2023-01-01",
          periodEnd: "2023-12-31",
          status: "acknowledged",
          submissionDate: "2024-01-15",
          score: 92,
        },
      ]
      setReviews(mockReviews)
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchForms = async () => {
    try {
      // Mock form templates
      const mockForms: ReviewForm[] = [
        {
          id: "1",
          name: "Quarterly Performance Review",
          description: "Comprehensive quarterly assessment",
          createdAt: "2024-01-01",
          fields: [
            {
              id: "1",
              name: "Overall Performance",
              type: "rating",
              required: true,
            },
            {
              id: "2",
              name: "Communication Skills",
              type: "rating",
              required: true,
            },
            {
              id: "3",
              name: "Goals Achievement",
              type: "text",
              required: false,
            },
          ],
        },
        {
          id: "2",
          name: "Monthly Check-in",
          description: "Quick monthly performance check",
          createdAt: "2024-01-01",
          fields: [
            {
              id: "1",
              name: "Monthly Goals Met",
              type: "checkbox",
              required: true,
            },
            {
              id: "2",
              name: "Areas for Improvement",
              type: "text",
              required: false,
            },
          ],
        },
      ]
      setForms(mockForms)
    } catch (error) {
      console.error("Failed to fetch forms:", error)
    }
  }

  const createNewReview = () => {
    // This would open a modal or navigate to a form creation page
    console.log("Creating new review")
  }

  const createNewForm = () => {
    // This would open a form builder
    console.log("Creating new form template")
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Performance Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="reviews">Active Reviews</TabsTrigger>
              <TabsTrigger value="templates">Form Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="reviews" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Performance Reviews</h3>
                <Button onClick={createNewReview}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Review
                </Button>
              </div>

              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-medium">{review.formName}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <User className="h-4 w-4 mr-1" />
                              {review.agentName}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {review.periodStart} to {review.periodEnd}
                            </div>
                          </div>
                          {review.submissionDate && (
                            <p className="text-sm text-gray-500">Submitted: {review.submissionDate}</p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={
                              review.status === "draft"
                                ? "secondary"
                                : review.status === "submitted"
                                  ? "default"
                                  : "outline"
                            }
                          >
                            {review.status}
                          </Badge>
                          {review.score && <Badge variant="outline">Score: {review.score}%</Badge>}
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          {review.status === "draft" && (
                            <Button size="sm">
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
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
            </TabsContent>

            <TabsContent value="templates" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Review Form Templates</h3>
                <Button onClick={createNewForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Template
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {forms.map((form) => (
                  <Card key={form.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h4 className="font-medium">{form.name}</h4>
                        <p className="text-sm text-gray-600">{form.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">{form.fields.length} fields</span>
                          <div className="space-x-2">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-1" />
                              Preview
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {forms.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-gray-500">No form templates found.</div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
