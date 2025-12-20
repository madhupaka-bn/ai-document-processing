"use client"

import { useEffect, useState } from "react"
import { X, FileText, User, AlertTriangle, Info, Loader2, AlertCircle } from "lucide-react"
import { Card } from "@/components/ui/card"

interface RecordDetailModalProps {
  recordId: string
  onClose: () => void
}

export default function RecordDetailModal({ recordId, onClose }: RecordDetailModalProps) {
  const [report, setReport] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchReportDetails()
  }, [recordId])

  const fetchReportDetails = async () => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/medical-report-by-id?id=${recordId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch report details")
      }

      setReport(data.report)
    } catch (err: any) {
      setError(err.message || "Failed to load report details")
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return "bg-red-100 text-red-700 border-red-200"
      case "moderate":
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-200"
      case "low":
      case "mild":
        return "bg-green-100 text-green-700 border-green-200"
      default:
        return "bg-slate-100 text-slate-700 border-slate-200"
    }
  }

  const getInterpretationColor = (interpretation?: string) => {
    switch (interpretation?.toLowerCase()) {
      case "high":
        return "text-red-600"
      case "low":
        return "text-orange-600"
      case "normal":
        return "text-green-600"
      default:
        return "text-slate-600"
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-lg bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Medical Report Analysis</h2>
              <p className="text-sm text-slate-600">Comprehensive report details</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100 transition-colors">
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isLoading ? (
            <Card className="border-slate-200 bg-white p-12">
              <div className="flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-slate-600">Loading report details...</p>
              </div>
            </Card>
          ) : error ? (
            <Card className="border-red-200 bg-red-50 p-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-6 w-6 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </Card>
          ) : report ? (
            <>
              {/* Seriousness Badge */}
              {report.seriousness && (
                <div className="flex justify-center">
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 ${getSeverityColor(
                      report.seriousness,
                    )}`}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    {report.seriousness.toUpperCase()} SEVERITY
                  </span>
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid gap-4 md:grid-cols-2">
                {report.overallSummary && (
                  <Card className="border-blue-200 bg-blue-50 p-6">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-blue-900 mb-2">Overall Summary</h3>
                        <p className="text-sm text-blue-800 leading-relaxed">{report.overallSummary}</p>
                      </div>
                    </div>
                  </Card>
                )}

                {report.laymanSummary && (
                  <Card className="border-green-200 bg-green-50 p-6">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-green-900 mb-2">In Simple Terms</h3>
                        <p className="text-sm text-green-800 leading-relaxed">{report.laymanSummary}</p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>

              {/* Precautions & Future Implications */}
              <div className="grid gap-4 md:grid-cols-2">
                {report.precautions && (
                  <Card className="border-purple-200 bg-purple-50 p-6">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-purple-900 mb-2">Precautions</h3>
                        <p className="text-sm text-purple-800 leading-relaxed">{report.precautions}</p>
                      </div>
                    </div>
                  </Card>
                )}

                {report.futureImplications && (
                  <Card className="border-orange-200 bg-orange-50 p-6">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-orange-900 mb-2">Future Implications</h3>
                        <p className="text-sm text-orange-800 leading-relaxed">{report.futureImplications}</p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>

              {/* Conditions & Tests */}
              {report.conditions && report.conditions.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900">Test Results & Conditions</h3>
                  {report.conditions.map((condition: any, idx: number) => (
                    <Card key={idx} className="border-slate-200 bg-white p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-base font-semibold text-slate-900">
                          {condition.conditionName || "Test Results"}
                        </h4>
                        {condition.status && (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${
                              condition.status === "normal"
                                ? "bg-green-100 text-green-700 border-green-200"
                                : condition.status === "abnormal"
                                  ? "bg-red-100 text-red-700 border-red-200"
                                  : "bg-yellow-100 text-yellow-700 border-yellow-200"
                            }`}
                          >
                            {condition.status.toUpperCase()}
                          </span>
                        )}
                      </div>

                      {condition.summary && (
                        <p className="text-sm text-slate-700 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                          {condition.summary}
                        </p>
                      )}

                      {condition.tests && condition.tests.length > 0 && (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-slate-200">
                                <th className="text-left py-2 px-3 font-semibold text-slate-700">Test Name</th>
                                <th className="text-left py-2 px-3 font-semibold text-slate-700">Value</th>
                                <th className="text-left py-2 px-3 font-semibold text-slate-700">Normal Range</th>
                                <th className="text-left py-2 px-3 font-semibold text-slate-700">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {condition.tests.map((test: any, testIdx: number) => (
                                <tr key={testIdx} className="border-b border-slate-100 hover:bg-slate-50">
                                  <td className="py-3 px-3 font-medium text-slate-900">{test.testName || "-"}</td>
                                  <td className="py-3 px-3 text-slate-700">
                                    {test.observedValue || "-"} {test.unit || ""}
                                  </td>
                                  <td className="py-3 px-3 text-slate-600 text-xs">
                                    {test.normalRange || "Not specified"}
                                  </td>
                                  <td className="py-3 px-3">
                                    {test.interpretation && (
                                      <span className={`font-medium ${getInterpretationColor(test.interpretation)}`}>
                                        {test.interpretation.toUpperCase()}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {condition.clinicalNotes && (
                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-xs font-semibold text-blue-900 mb-1">Clinical Notes</p>
                          <p className="text-sm text-blue-800">{condition.clinicalNotes}</p>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}

              {/* Flags */}
              {report.flags && report.flags.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-900">Important Flags</h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    {report.flags.map((flag: any, idx: number) => (
                      <Card
                        key={idx}
                        className={`border p-4 ${
                          flag.priority === "high"
                            ? "border-red-300 bg-red-50"
                            : flag.priority === "medium"
                              ? "border-yellow-300 bg-yellow-50"
                              : "border-blue-300 bg-blue-50"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle
                            className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                              flag.priority === "high"
                                ? "text-red-600"
                                : flag.priority === "medium"
                                  ? "text-yellow-600"
                                  : "text-blue-600"
                            }`}
                          />
                          <div>
                            <p className="text-xs font-semibold uppercase mb-1">
                              {flag.type?.replace(/_/g, " ") || "Flag"}
                            </p>
                            <p className="text-sm">{flag.reason || "No details provided"}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata */}
              <Card className="border-slate-200 bg-slate-50 p-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Report Information</h3>
                <div className="grid gap-4 md:grid-cols-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">AI Version</p>
                    <p className="font-medium text-slate-900">{report.aiVersion || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">Processing Status</p>
                    <p className="font-medium text-slate-900">{report.processingStatus || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">Created At</p>
                    <p className="font-medium text-slate-900">
                      {report.createdAt ? new Date(report.createdAt).toLocaleString() : "N/A"}
                    </p>
                  </div>
                </div>
              </Card>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
