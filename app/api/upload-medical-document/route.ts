import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const userId = formData.get("userId") as string
    const reportType = formData.get("reportType") as string

    if (!file || !userId) {
      return NextResponse.json({ error: "File and user ID are required" }, { status: 400 })
    }

    if (!reportType) {
      return NextResponse.json({ error: "Report type is required" }, { status: 400 })
    }

    console.log("[v0] Uploading document:", file.name, "for user:", userId, "report type:", reportType)

    // Prepare form data for backend API
    const backendFormData = new FormData()
    backendFormData.append("report", file)
    backendFormData.append("userId", userId)
    backendFormData.append("reportType", reportType)

    // Call the real backend API
    const backendUrl = "https://urogenous-uninfused-janis.ngrok-free.dev/api/v1/ocr-report-reading/medical-report"
    
    try {
      const response = await fetch(backendUrl, {
        method: "POST",
        body: backendFormData,
        headers: {
          "ngrok-skip-browser-warning": "true",
          "User-Agent": "v0-medical-analyzer",
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error(`Backend API error: ${response.status}`, errorData)
        throw new Error(errorData.message || `Backend API returned status ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Backend response:", data)

      return NextResponse.json({
        success: true,
        message: "The document is being processed and will be visible in the previously scanned documents once the process is complete.",
        data: data,
      })
    } catch (backendError: any) {
      console.error("Backend API error:", backendError)
      throw new Error(backendError.message || "Failed to communicate with backend API")
    }
  } catch (error: any) {
    console.error("Error uploading document:", error)
    return NextResponse.json({ error: error.message || "Failed to upload document" }, { status: 500 })
  }
}
