"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Upload, X, FileAudio, Check } from "lucide-react"
import type { AuthUser } from "@/lib/auth"

interface CallUploadProps {
  user: AuthUser
}

interface UploadFile {
  id: string
  file: File
  progress: number
  status: "pending" | "uploading" | "success" | "error"
  error?: string
  metadata: {
    callId: string
    agentId: string
    callDate: string
    callTime: string
    duration: string
    category: string
  }
}

export function CallUpload({ user }: CallUploadProps) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([])

  // Fetch agents on component mount
  useState(() => {
    fetchAgents()
  })

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/users?role=agent", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        setAgents(
          data.users.map((user: any) => ({
            id: user.id,
            name: `${user.firstName} ${user.lastName}`,
          })),
        )
      }
    } catch (err) {
      console.error("Failed to fetch agents:", err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const newFiles: UploadFile[] = Array.from(e.target.files).map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      progress: 0,
      status: "pending",
      metadata: {
        callId: "",
        agentId: "",
        callDate: new Date().toISOString().split("T")[0],
        callTime: new Date().toTimeString().split(" ")[0].substring(0, 5),
        duration: "",
        category: "general",
      },
    }))

    setFiles((prev) => [...prev, ...newFiles])

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const updateFileMetadata = (id: string, field: string, value: string) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === id
          ? {
              ...file,
              metadata: {
                ...file.metadata,
                [field]: value,
              },
            }
          : file,
      ),
    )
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id))
  }

  const uploadFiles = async () => {
    // Validate files
    const invalidFiles = files.filter(
      (file) =>
        file.status === "pending" &&
        (!file.metadata.callId.trim() || !file.metadata.agentId.trim() || !file.metadata.duration.trim()),
    )

    if (invalidFiles.length > 0) {
      setError("Please fill in all required fields for each file")
      return
    }

    setUploading(true)
    setError("")
    setSuccess("")

    const pendingFiles = files.filter((file) => file.status === "pending")
    let successCount = 0

    for (const fileData of pendingFiles) {
      try {
        // Update status to uploading
        setFiles((prev) => prev.map((f) => (f.id === fileData.id ? { ...f, status: "uploading", progress: 0 } : f)))

        const formData = new FormData()
        formData.append("file", fileData.file)
        formData.append("metadata", JSON.stringify(fileData.metadata))

        const token = localStorage.getItem("token")
        const xhr = new XMLHttpRequest()

        xhr.open("POST", "/api/calls/upload", true)
        xhr.setRequestHeader("Authorization", `Bearer ${token}`)

        // Track upload progress
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100)
            setFiles((prev) => prev.map((f) => (f.id === fileData.id ? { ...f, progress } : f)))
          }
        }

        // Handle response
        xhr.onload = () => {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText)
            if (response.success) {
              setFiles((prev) =>
                prev.map((f) => (f.id === fileData.id ? { ...f, status: "success", progress: 100 } : f)),
              )
              successCount++
            } else {
              setFiles((prev) =>
                prev.map((f) => (f.id === fileData.id ? { ...f, status: "error", error: response.message } : f)),
              )
            }
          } else {
            setFiles((prev) =>
              prev.map((f) => (f.id === fileData.id ? { ...f, status: "error", error: "Upload failed" } : f)),
            )
          }
        }

        xhr.onerror = () => {
          setFiles((prev) =>
            prev.map((f) => (f.id === fileData.id ? { ...f, status: "error", error: "Network error" } : f)),
          )
        }

        xhr.send(formData)

        // Wait for this upload to complete before starting the next one
        await new Promise<void>((resolve) => {
          xhr.onloadend = () => resolve()
        })
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) => (f.id === fileData.id ? { ...f, status: "error", error: "Upload failed" } : f)),
        )
      }
    }

    setUploading(false)

    if (successCount > 0) {
      setSuccess(`Successfully uploaded ${successCount} file(s)`)
    }
  }

  const clearCompleted = () => {
    setFiles((prev) => prev.filter((file) => file.status === "pending" || file.status === "uploading"))
    setSuccess("")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Call Recordings</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 bg-green-50 text-green-800 border-green-200">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-2 text-gray-500" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">MP3, WAV, or OGG (MAX. 50MB)</p>
                </div>
                <Input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  accept="audio/mp3,audio/wav,audio/ogg"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Files to Upload</h3>
                  <div className="space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearCompleted}
                      disabled={uploading || !files.some((f) => f.status === "success" || f.status === "error")}
                    >
                      Clear Completed
                    </Button>
                    <Button
                      size="sm"
                      onClick={uploadFiles}
                      disabled={uploading || !files.some((f) => f.status === "pending")}
                    >
                      {uploading ? "Uploading..." : "Upload All"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  {files.map((file) => (
                    <div key={file.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center">
                          <FileAudio className="h-5 w-5 mr-2 text-blue-600" />
                          <div>
                            <p className="font-medium">{file.file.name}</p>
                            <p className="text-sm text-gray-500">{(file.file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          {file.status === "success" && <Check className="h-5 w-5 text-green-600 mr-2" />}
                          {file.status === "error" && (
                            <span className="text-red-600 text-sm mr-2">{file.error || "Error"}</span>
                          )}
                          {file.status === "pending" && (
                            <Button variant="ghost" size="sm" onClick={() => removeFile(file.id)} disabled={uploading}>
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>

                      {file.status === "uploading" && <Progress value={file.progress} className="h-2 mb-2" />}

                      {file.status === "pending" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                          <div>
                            <label className="text-xs font-medium">Call ID*</label>
                            <Input
                              value={file.metadata.callId}
                              onChange={(e) => updateFileMetadata(file.id, "callId", e.target.value)}
                              placeholder="Enter call ID"
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Agent*</label>
                            <select
                              value={file.metadata.agentId}
                              onChange={(e) => updateFileMetadata(file.id, "agentId", e.target.value)}
                              className="w-full px-3 py-2 border rounded-md mt-1"
                            >
                              <option value="">Select Agent</option>
                              {agents.map((agent) => (
                                <option key={agent.id} value={agent.id}>
                                  {agent.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-xs font-medium">Call Date</label>
                            <Input
                              type="date"
                              value={file.metadata.callDate}
                              onChange={(e) => updateFileMetadata(file.id, "callDate", e.target.value)}
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Call Time</label>
                            <Input
                              type="time"
                              value={file.metadata.callTime}
                              onChange={(e) => updateFileMetadata(file.id, "callTime", e.target.value)}
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Duration (MM:SS)*</label>
                            <Input
                              value={file.metadata.duration}
                              onChange={(e) => updateFileMetadata(file.id, "duration", e.target.value)}
                              placeholder="05:30"
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Category</label>
                            <select
                              value={file.metadata.category}
                              onChange={(e) => updateFileMetadata(file.id, "category", e.target.value)}
                              className="w-full px-3 py-2 border rounded-md mt-1"
                            >
                              <option value="general">General</option>
                              <option value="complaint">Complaint</option>
                              <option value="inquiry">Inquiry</option>
                              <option value="support">Support</option>
                              <option value="sales">Sales</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
