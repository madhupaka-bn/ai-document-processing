"use client"

import { useState, useEffect } from "react"
import { FileText, Loader2 } from "lucide-react"
import { Card } from "@/components/ui/card"
// import ApiKeyForm from "@/components/api-key-form"
import MedicalDocumentUpload from "@/components/medical-document-upload"
import PreviousRecords from "@/components/previous-records"
import RecordDetailModal from "@/components/record-detail-modal"

// Hardcoded user ID as requested
const USER_ID = "127054"

export default function Home() {
  // const [apiKey, setApiKey] = useState("")
  // const handleApiKeySubmit = (key: string) => {
  //   setApiKey(key)
  // }

  const [isProcessing, setIsProcessing] = useState(false)
  const [processingMessage, setProcessingMessage] = useState("")
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Check if there's a document currently being processed
  useEffect(() => {
    checkProcessingStatus()
  }, [])

  const checkProcessingStatus = async () => {
    try {
      const response = await fetch(`/api/check-processing?userId=${USER_ID}`)
      const data = await response.json()

      if (data.isProcessing) {
        setIsProcessing(true)
        setProcessingMessage(data.message || "We are currently processing the earlier document. Please wait.")
      } else {
        setIsProcessing(false)
        setProcessingMessage("")
      }
    } catch (error) {
      console.error("Error checking processing status:", error)
    }
  }

  const handleRecordClick = (recordId: string) => {
    setSelectedRecordId(recordId)
    setShowModal(true)
  }

  const handleUploadSuccess = () => {
    // Refresh processing status and records list after upload
    checkProcessingStatus()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Medical Document Analyzer</h1>
              <p className="mt-1 text-sm text-slate-600">Upload and analyze medical reports with AI</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* {!apiKey ? (
          <ApiKeyForm onSubmit={handleApiKeySubmit} />
        ) : ( */}
        <>
          {/* Upload Section or Processing Message */}
          {isProcessing ? (
            <Card className="border-yellow-200 bg-yellow-50 p-8">
              <div className="flex items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-yellow-600" />
                <div>
                  <h3 className="text-lg font-semibold text-yellow-900">Processing in Progress</h3>
                  <p className="text-sm text-yellow-700 mt-1">{processingMessage}</p>
                </div>
              </div>
            </Card>
          ) : (
            <MedicalDocumentUpload userId={USER_ID} onUploadSuccess={handleUploadSuccess} />
          )}

          {/* Previously Scanned Records Section */}
          <PreviousRecords userId={USER_ID} onRecordClick={handleRecordClick} />
        </>
        {/* )} */}
      </div>

      {/* Record Detail Modal */}
      {showModal && selectedRecordId && (
        <RecordDetailModal
          recordId={selectedRecordId}
          onClose={() => {
            setShowModal(false)
            setSelectedRecordId(null)
          }}
        />
      )}
    </main>
  )
}
