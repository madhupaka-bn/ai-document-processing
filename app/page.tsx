"use client"

import { useState, useEffect, useRef } from "react"
import { FileText, Loader2, CheckCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const previousProcessingState = useRef<boolean>(false)

  // Check if there's a document currently being processed
  useEffect(() => {
    checkProcessingStatus()
  }, [])

  // Set up polling when processing starts
  useEffect(() => {
    if (isProcessing) {
      // Start polling every 8 seconds
      pollingIntervalRef.current = setInterval(() => {
        checkProcessingStatus()
      }, 8000)
    } else {
      // Stop polling when not processing
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }

    return () => {
      // Cleanup on unmount
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [isProcessing])

  const checkProcessingStatus = async () => {
    try {
      const response = await fetch(`/api/check-processing?userId=${USER_ID}`)
      const data = await response.json()

      if (data.isProcessing) {
        previousProcessingState.current = true
        setIsProcessing(true)
        setProcessingMessage(data.message || "We are currently processing the earlier document. Please wait.")
      } else {
        // Check if we just finished processing
        if (previousProcessingState.current && !data.isProcessing) {
          // Processing just completed - show success modal
          setShowSuccessModal(true)
        }
        previousProcessingState.current = false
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
    setIsProcessing(true)
    previousProcessingState.current = true
    checkProcessingStatus()
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    // Refresh the records list to show the newly processed document
    window.location.reload()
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

      {/* Success Modal */}
      <AlertDialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-center text-xl">Processing Complete!</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-base">
              Your document has been successfully processed and is now available in the previously scanned documents section.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction onClick={handleSuccessModalClose}>
              View Document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
