import { type NextRequest, NextResponse } from "next/server"
import { getApiUrl } from "@/lib/config"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || 127054

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const backendUrl = `${getApiUrl("ocr-report-reading/current-proccessing-status")}?user_id=${userId}`

    try {
      const response = await fetch(backendUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          "User-Agent": "v0-medical-analyzer",
        },
      })

      if (!response.ok) {
        console.error(`Backend returned status ${response.status}, falling back to mock data`)
        throw new Error(`Backend API error: ${response.status}`)
      }

      const result = await response.json()

      // Parse backend response format: { status, message, data: { isProcessing }, hide_columns }
      return NextResponse.json({
        isProcessing: result.data?.isProcessing || false,
        message: result.data?.isProcessing ? "We are currently processing your earlier document. Please wait." : "",
        backendResponse: result,
      })
    } catch (fetchError) {
      console.error("Backend unavailable, using mock data:", fetchError)

      return NextResponse.json({
        isProcessing: false,
        message: "",
        mock: true,
      })
    }
  } catch (error) {
    console.error("Error checking processing status:", error)
    return NextResponse.json({ error: "Failed to check processing status" }, { status: 500 })
  }
}
