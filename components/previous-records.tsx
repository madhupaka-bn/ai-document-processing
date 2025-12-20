"use client"

import { useState, useEffect } from "react"
import { FileText, Calendar, Loader2, AlertCircle, ExternalLink } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "./ui/badge"

interface Record {
  _id: string
  aiVersion: string
  processingStatus: string
  reportType:String
  createdAt: string
  originalImageUrl?: string
}

interface PreviousRecordsProps {
  userId: string
  onRecordClick: (recordId: string) => void
}

export default function PreviousRecords({ userId, onRecordClick }: PreviousRecordsProps) {
  const [records, setRecords] = useState<Record[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchRecords()
  }, [userId])

  const fetchRecords = async () => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/medical-records?userId=${userId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch records")
      }

      setRecords(data.records || [])
    } catch (err: any) {
      setError(err.message || "Failed to load records")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">Previously Scanned Records</h2>

      {isLoading ? (
        <Card className="border-slate-200 bg-white p-8">
          <div className="flex items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <p className="text-slate-600">Loading records...</p>
          </div>
        </Card>
      ) : error ? (
        <Card className="border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </Card>
      ) : records.length === 0 ? (
        <Card className="border-slate-200 bg-slate-50 p-8">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-slate-400" />
            <p className="mt-4 text-slate-600">No records found</p>
            <p className="mt-1 text-sm text-slate-500">Upload your first medical document to get started</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {records.map((record) => (
            <Card
              key={record._id}
              onClick={() => onRecordClick(record._id)}
              className="border-slate-200 bg-white p-6 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-100 p-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{record.reportType?.toUpperCase() || 'Medical Report'}</h3>
                  <p className="text-sm text-slate-600 mt-1">AI: {record.aiVersion}</p>
                  {record?.originalImageUrl && (
                    <a
                      href={record.originalImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center"
                    >
                    <Badge
                      variant="outline"
                      className="flex mt-1 items-center justify-center gap-1 cursor-pointer text-[10px] bg-blue-50 text-blue-600 hover:text-blue-800"
                    >
                      <span className="mt-1">View Original File</span>
                      <ExternalLink className="h-3 w-3" />
                    </Badge>
                    </a>
                   )
                  }

                  <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(record.createdAt).toLocaleString('en-GB', {day: '2-digit',month: '2-digit',year: 'numeric',hour: '2-digit',minute: '2-digit',hour12: true})}</span>
                  </div>
                  <div className="mt-3">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        record.processingStatus === "completed"
                          ? "bg-green-100 text-green-700"
                          : record.processingStatus === "processing"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {record.processingStatus}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
