"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Loader, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import BillTable from "./bill-table"
import NutritionCard from "./nutrition-card"
import MedicalReportCard from "./medical-report-card"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  data?: any
}

interface ChatInterfaceProps {
  apiKey: string
  images: { name: string; url: string; type: string }[]
  mode: "bill" | "nutrition" | "medical"
}

export default function ChatInterface({ apiKey, images, mode }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [chatReady, setChatReady] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const analyzeImages = async () => {
      setIsLoading(true)
      setError("")

      try {
        let query = ""
        if (mode === "bill") {
          query = "Extract all items and prices from this bill."
        } else if (mode === "nutrition") {
          query = "Give me the number of calories with breakdown of proteins, carbs, etc in the food in the image."
        } else {
          query = "Extract important medical information from this report."
        }

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            apiKey,
            images,
            query,
            mode,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Failed to analyze documents")
        }

        let contentLabel = "Bill Analysis"
        if (mode === "nutrition") contentLabel = "Nutrition Analysis"
        if (mode === "medical") contentLabel = "Medical Report Analysis"

        setMessages([
          {
            id: "1",
            role: "assistant",
            content: contentLabel,
            data: data.analysis,
          },
        ])
        setChatReady(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setIsLoading(false)
      }
    }

    analyzeImages()
  }, [])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey,
          images,
          messages: [...messages, userMessage],
          query: input,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response")
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.response,
        },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Chat Area */}
      <div className="lg:col-span-2 flex flex-col">
        <Card className="flex-1 border-slate-200 bg-white p-6 shadow-md flex flex-col">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500"></div>
            <h2 className="text-lg font-semibold text-slate-900">
              {mode === "bill"
                ? "Bill Analysis"
                : mode === "nutrition"
                  ? "Nutrition Analysis"
                  : "Medical Report Analysis"}
            </h2>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex-1 space-y-4 overflow-y-auto mb-4 min-h-96">
            {isLoading && messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Loader className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
                  <p className="text-slate-600">Analyzing your documents...</p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div key={message.id}>
                    {message.data ? (
                      <div>
                        {mode === "bill" ? (
                          <BillTable data={message.data} />
                        ) : mode === "nutrition" ? (
                          <NutritionCard data={message.data} />
                        ) : (
                          <MedicalReportCard data={message.data} />
                        )}
                      </div>
                    ) : (
                      <div className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.role === "user"
                              ? "bg-blue-600 text-white rounded-br-none"
                              : "bg-slate-100 text-slate-900 rounded-bl-none"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && messages.length > 0 && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-900 px-4 py-2 rounded-lg rounded-bl-none">
                      <Loader className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {chatReady && (
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                placeholder={
                  mode === "bill"
                    ? "Ask a question about the bill..."
                    : mode === "nutrition"
                      ? "Ask about nutritional details..."
                      : "Ask about the medical report..."
                }
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-2 rounded-lg transition-colors"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Image Preview Sidebar */}
      <div className="lg:col-span-1">
        <Card className="border-slate-200 bg-white p-6 shadow-md">
          <h3 className="mb-4 font-semibold text-slate-900">Uploaded Documents</h3>
          <div className="space-y-3">
            {images.map((img, idx) => (
              <div key={idx} className="rounded-lg overflow-hidden border border-slate-200">
                <img src={img.url || "/placeholder.svg"} alt={img.name} className="w-full h-32 object-cover" />
                <p className="p-2 text-xs text-slate-600 truncate bg-slate-50">{img.name}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
