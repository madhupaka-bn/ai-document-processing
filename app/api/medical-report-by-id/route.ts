import { type NextRequest, NextResponse } from "next/server"
import { getApiUrl } from "@/lib/config"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "Report ID is required" }, { status: 400 })
  }

  try {
    const backendUrl = `${getApiUrl("ocr-report-reading/medical-report-by-id")}?id=${id}`

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        "User-Agent": "v0-medical-app",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[v0] Backend API error: ${response.status} - ${errorText}`)
      throw new Error(`Backend returned ${response.status}`)
    }

    const data = await response.json()

    if (data.status === "success" && data.data) {
      return NextResponse.json({ report: data.data })
    } else {
      throw new Error(data.message || "Failed to fetch report")
    }
  } catch (error: any) {
    console.error("[v0] Error fetching report details:", error)
    return NextResponse.json({ error: error.message || "Failed to fetch report details" }, { status: 500 })
  }
}
