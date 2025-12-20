import { type NextRequest, NextResponse } from "next/server"
import { getApiUrl } from "@/lib/config"

const dummyRecords = [
  {
    _id: "record_001",
    userId: "127054",
    documentType: "Blood Test",
    uploadDate: "2024-01-15T10:30:00Z",
    originalImageUrl: "https://example.com/files/blood_test_2024.pdf",
    status: "completed",
    analysis: {
      reportType: "Complete Blood Count (CBC)",
      testDate: "2024-01-14",
      findings: [
        "Hemoglobin levels are within normal range",
        "White blood cell count slightly elevated",
        "Platelet count normal",
      ],
      testResults: [
        {
          testName: "Hemoglobin",
          value: "14.5",
          unit: "g/dL",
          normalRange: "13.5-17.5",
          status: "normal",
        },
        {
          testName: "WBC Count",
          value: "11.2",
          unit: "10^3/μL",
          normalRange: "4.5-11.0",
          status: "high",
        },
        {
          testName: "Platelet Count",
          value: "250",
          unit: "10^3/μL",
          normalRange: "150-400",
          status: "normal",
        },
        {
          testName: "RBC Count",
          value: "5.0",
          unit: "10^6/μL",
          normalRange: "4.5-5.9",
          status: "normal",
        },
      ],
      diagnosis: "Mild leukocytosis - may indicate recent infection or inflammation",
      recommendations: [
        "Follow-up test recommended in 2 weeks",
        "Monitor for signs of infection",
        "Stay well hydrated",
      ],
    },
  },
  {
    _id: "record_002",
    userId: "127054",
    documentType: "Ultrasound",
    uploadDate: "2024-01-10T14:20:00Z",
    originalImageUrl: "https://example.com/files/abdominal_ultrasound_2024.pdf",
    status: "completed",
    analysis: {
      reportType: "Abdominal Ultrasound",
      testDate: "2024-01-09",
      findings: [
        "Liver size and texture appear normal",
        "No evidence of gallstones",
        "Kidneys show normal size and structure",
        "No free fluid in abdomen",
      ],
      testResults: [
        {
          testName: "Liver Size",
          value: "Normal",
          unit: "",
          normalRange: "Normal",
          status: "normal",
        },
        {
          testName: "Gallbladder",
          value: "No stones detected",
          unit: "",
          normalRange: "Normal",
          status: "normal",
        },
        {
          testName: "Right Kidney",
          value: "10.2 cm",
          unit: "cm",
          normalRange: "9-12 cm",
          status: "normal",
        },
        {
          testName: "Left Kidney",
          value: "10.5 cm",
          unit: "cm",
          normalRange: "9-12 cm",
          status: "normal",
        },
      ],
      diagnosis: "Normal abdominal ultrasound findings",
      recommendations: ["No immediate follow-up required", "Continue routine health checkups"],
    },
  },
  {
    _id: "record_003",
    userId: "127054",
    documentType: "Lipid Profile",
    uploadDate: "2024-01-05T09:15:00Z",
    originalImageUrl: "https://example.com/files/lipid_profile_2024.pdf",
    status: "completed",
    analysis: {
      reportType: "Lipid Panel",
      testDate: "2024-01-04",
      findings: [
        "Total cholesterol slightly elevated",
        "LDL cholesterol above optimal range",
        "HDL cholesterol within normal range",
        "Triglycerides normal",
      ],
      testResults: [
        {
          testName: "Total Cholesterol",
          value: "210",
          unit: "mg/dL",
          normalRange: "<200",
          status: "high",
        },
        {
          testName: "LDL Cholesterol",
          value: "135",
          unit: "mg/dL",
          normalRange: "<100",
          status: "high",
        },
        {
          testName: "HDL Cholesterol",
          value: "55",
          unit: "mg/dL",
          normalRange: ">40",
          status: "normal",
        },
        {
          testName: "Triglycerides",
          value: "100",
          unit: "mg/dL",
          normalRange: "<150",
          status: "normal",
        },
      ],
      diagnosis: "Borderline high cholesterol - lifestyle modifications recommended",
      recommendations: [
        "Reduce saturated fat intake",
        "Increase physical activity to 30 minutes daily",
        "Consider adding more fiber to diet",
        "Recheck lipid levels in 3 months",
      ],
    },
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const page = searchParams.get("page") || "1"
    const limit = searchParams.get("limit") || "10"

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const backendUrl = `${getApiUrl("ocr-report-reading/medical-reports")}?page=${page}&limit=${limit}&user_id=${userId}`

    try {
      const response = await fetch(backendUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          "User-Agent": "CustomAgent",
        },
      })

      if (!response.ok) {
        console.error(`Backend API returned ${response.status}`)
        throw new Error("Backend unavailable")
      }

      const data = await response.json()

      return NextResponse.json({
        records: data.data || [],
        pagination: data.table_meta_data || {},
        totalCount: data.totalCount || 0,
      })
    } catch (backendError) {
      console.error("Backend error:", backendError)
      return NextResponse.json({
        records: [],
        pagination: {},
        totalCount: 0,
      })
    }
  } catch (error) {
    console.error("Error fetching records:", error)
    return NextResponse.json({ error: "Failed to fetch records" }, { status: 500 })
  }
}
