"use client"

import { useState } from "react"
import { Sparkles, FileText } from "lucide-react"
import { Card } from "@/components/ui/card"
import ApiKeyForm from "@/components/api-key-form"
import ImageUpload from "@/components/image-upload"
import ChatInterface from "@/components/chat-interface"

export default function Home() {
  const [apiKey, setApiKey] = useState("")
  const [uploadedImages, setUploadedImages] = useState<{ name: string; url: string; type: string }[]>([])
  const [showChat, setShowChat] = useState(false)

  const handleApiKeySubmit = (key: string) => {
    setApiKey(key)
  }

  const handleImagesUpload = (images: { name: string; url: string; type: string }[]) => {
    setUploadedImages(images)
    setShowChat(true)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <Sparkles className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Document Analyzer</h1>
              <p className="mt-1 text-sm text-slate-600">Analyze receipts, medical reports & more with AI</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!apiKey ? (
          <ApiKeyForm onSubmit={handleApiKeySubmit} />
        ) : !showChat ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-slate-200 bg-white p-8 shadow-md">
              <div className="mb-6 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-slate-900">Upload Documents</h2>
              </div>
              <ImageUpload onUpload={handleImagesUpload} />
            </Card>

            <div className="rounded-lg border border-slate-200 bg-blue-50 p-6">
              <h3 className="mb-4 font-semibold text-slate-900">How it works</h3>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex gap-3">
                  <span className="rounded-full bg-blue-200 px-2 py-0.5 text-xs font-bold text-blue-700">1</span>
                  <span>Upload images of shopping bills or medical reports</span>
                </li>
                <li className="flex gap-3">
                  <span className="rounded-full bg-blue-200 px-2 py-0.5 text-xs font-bold text-blue-700">2</span>
                  <span>AI analyzes the documents automatically</span>
                </li>
                <li className="flex gap-3">
                  <span className="rounded-full bg-blue-200 px-2 py-0.5 text-xs font-bold text-blue-700">3</span>
                  <span>Ask follow-up questions about the content</span>
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <ChatInterface apiKey={apiKey} images={uploadedImages} />
        )}
      </div>
    </main>
  )
}
