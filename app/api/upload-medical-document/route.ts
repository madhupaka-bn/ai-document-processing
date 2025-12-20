import { type NextRequest, NextResponse } from "next/server"

let processingState = false

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const userId = formData.get("userId") as string

    if (!file || !userId) {
      return NextResponse.json({ error: "File and user ID are required" }, { status: 400 })
    }

    console.log("[v0] Uploading document:", file.name, "for user:", userId)

    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Set processing state to true
    processingState = true

    // Simulate processing by setting it back to false after 5 seconds
    setTimeout(() => {
      processingState = false
      console.log("[v0] Document processing completed")
    }, 5000)

    return NextResponse.json({
      success: true,
      message: "Document uploaded successfully and is being processed",
      data: {
        documentId: `doc_${Date.now()}`,
        status: "processing",
        estimatedTime: "2-3 minutes",
      },
    })
  } catch (error: any) {
    console.error("Error uploading document:", error)
    return NextResponse.json({ error: error.message || "Failed to upload document" }, { status: 500 })
  }
}

// Endpoint to check current processing state
export async function GET(request: NextRequest) {
  return NextResponse.json({
    isProcessing: processingState,
    message: processingState ? "Document is currently being processed" : "No document is being processed",
  })
}
