"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Upload, FileText, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface MedicalDocumentUploadProps {
  userId: string
  onUploadSuccess?: () => void
}

export default function MedicalDocumentUpload({ userId, onUploadSuccess }: MedicalDocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [reportType, setReportType] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      validateAndSetFile(droppedFile)
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      validateAndSetFile(selectedFile)
    }
  }

  const validateAndSetFile = (selectedFile: File) => {
    setError("")

    // Validate file type (PDF or image)
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
    if (!validTypes.includes(selectedFile.type)) {
      setError("Please upload a PDF or image file (JPG, PNG)")
      return
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (selectedFile.size > maxSize) {
      setError("File size must be less than 10MB")
      return
    }

    setFile(selectedFile)
  }

  const handleRemoveFile = () => {
    setFile(null)
    setReportType("")
    setError("")
    setSuccess("")
  }

  const handleUpload = async () => {
    if (!file) return

    // Validate report type
    if (!reportType.trim()) {
      setError("Please enter a report type")
      return
    }

    setIsUploading(true)
    setError("")
    setSuccess("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("userId", userId)
      formData.append("reportType", reportType.trim())

      const response = await fetch("/api/upload-medical-document", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload document")
      }

      setSuccess(data.message || "The document is being processed and will be visible in the previously scanned documents once the process is complete.")
      setFile(null)
      setReportType("")

      // Trigger refresh of parent component
      if (onUploadSuccess) {
        onUploadSuccess()
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload document. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Card className="border-slate-200 bg-white p-8 shadow-md">
      <div className="mb-6 flex items-center gap-2">
        <FileText className="h-5 w-5 text-blue-600" />
        <h2 className="text-xl font-semibold text-slate-900">Upload Medical Document</h2>
      </div>

      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : file
              ? "border-green-300 bg-green-50"
              : "border-slate-300 bg-slate-50 hover:border-slate-400"
        }`}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileSelect}
        />

        {!file ? (
          <>
            <Upload className="mx-auto h-12 w-12 text-slate-400" />
            <p className="mt-4 text-sm font-medium text-slate-700">Drag and drop your medical document here</p>
            <p className="mt-1 text-xs text-slate-500">or</p>
            <label
              htmlFor="file-upload"
              className="mt-2 inline-block cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Browse Files
            </label>
            <p className="mt-4 text-xs text-slate-500">Supports PDF, JPG, PNG (max 10MB)</p>
          </>
        ) : (
          <div className="flex items-center justify-center gap-3">
            <FileText className="h-8 w-8 text-green-600" />
            <div className="text-left">
              <p className="text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button onClick={handleRemoveFile} className="ml-4 rounded-full p-1 hover:bg-slate-200 transition-colors">
              <X className="h-5 w-5 text-slate-600" />
            </button>
          </div>
        )}
      </div>

      {/* Report Type Input Field */}
      {file && (
        <div className="mt-4">
          <Label htmlFor="report-type" className="text-slate-900">
            Report Type <span className="text-red-600">*</span>
          </Label>
          <Input
            id="report-type"
            type="text"
            placeholder="e.g., Blood Test, Diabetes Test, Kidney Ultrasound"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="mt-2"
            disabled={isUploading}
          />
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3">
          <p className="text-sm text-green-700">{success}</p>
        </div>
      )}

      {file && !success && (
        <Button
          onClick={handleUpload}
          disabled={isUploading || !reportType.trim()}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Upload & Analyze"
          )}
        </Button>
      )}
    </Card>
  )
}
