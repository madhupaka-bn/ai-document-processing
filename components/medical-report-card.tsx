import { Card } from "@/components/ui/card"
import { Activity, AlertTriangle, FileText, CheckCircle } from "lucide-react"

interface MedicalReportData {
  reportType?: string
  patientInfo?: {
    name?: string
    age?: number
    gender?: string
  }
  testDate?: string
  keyFindings?: string[]
  testResults?: Array<{
    test: string
    value: string
    unit?: string
    normalRange?: string
    status?: "normal" | "high" | "low"
  }>
  diagnosis?: string
  recommendations?: string[]
  error?: string
}

interface MedicalReportCardProps {
  data: MedicalReportData
}

export default function MedicalReportCard({ data }: MedicalReportCardProps) {
  if (data.error) {
    return (
      <Card className="border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-900">Unable to Analyze</h3>
            <p className="text-sm text-red-700">Could not extract medical information from the image.</p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Report Header */}
      <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-blue-100 p-3">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-900">{data.reportType || "Medical Report"}</h3>
            {data.testDate && <p className="text-sm text-slate-600 mt-1">Date: {data.testDate}</p>}
            {data.patientInfo && (
              <div className="mt-2 flex gap-4 text-sm text-slate-700">
                {data.patientInfo.name && <span>Patient: {data.patientInfo.name}</span>}
                {data.patientInfo.age && <span>Age: {data.patientInfo.age}</span>}
                {data.patientInfo.gender && <span>Gender: {data.patientInfo.gender}</span>}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Test Results */}
      {data.testResults && data.testResults.length > 0 && (
        <Card className="border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold text-slate-900">Test Results</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left text-sm font-semibold text-slate-700">Test</th>
                  <th className="pb-3 text-left text-sm font-semibold text-slate-700">Value</th>
                  <th className="pb-3 text-left text-sm font-semibold text-slate-700">Normal Range</th>
                  <th className="pb-3 text-left text-sm font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.testResults.map((result, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-3 text-sm text-slate-900">{result.test}</td>
                    <td className="py-3 text-sm font-medium text-slate-900">
                      {result.value} {result.unit && <span className="text-slate-600">{result.unit}</span>}
                    </td>
                    <td className="py-3 text-sm text-slate-600">{result.normalRange || "-"}</td>
                    <td className="py-3">
                      {result.status === "normal" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                          <CheckCircle className="h-3 w-3" />
                          Normal
                        </span>
                      )}
                      {result.status === "high" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                          <AlertTriangle className="h-3 w-3" />
                          High
                        </span>
                      )}
                      {result.status === "low" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700">
                          <AlertTriangle className="h-3 w-3" />
                          Low
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Key Findings */}
      {data.keyFindings && data.keyFindings.length > 0 && (
        <Card className="border-slate-200 bg-white p-6">
          <h4 className="mb-3 font-semibold text-slate-900">Key Findings</h4>
          <ul className="space-y-2">
            {data.keyFindings.map((finding, idx) => (
              <li key={idx} className="flex gap-2 text-sm text-slate-700">
                <span className="text-blue-600">•</span>
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Diagnosis */}
      {data.diagnosis && (
        <Card className="border-purple-200 bg-purple-50 p-6">
          <h4 className="mb-2 font-semibold text-purple-900">Diagnosis</h4>
          <p className="text-sm text-purple-800">{data.diagnosis}</p>
        </Card>
      )}

      {/* Recommendations */}
      {data.recommendations && data.recommendations.length > 0 && (
        <Card className="border-green-200 bg-green-50 p-6">
          <h4 className="mb-3 font-semibold text-green-900">Recommendations</h4>
          <ul className="space-y-2">
            {data.recommendations.map((rec, idx) => (
              <li key={idx} className="flex gap-2 text-sm text-green-800">
                <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5 text-green-600" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
