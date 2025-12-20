"use client"

import { Card } from "@/components/ui/card"
import { CheckCircle, Key } from "lucide-react"

export default function ApiStatusIndicator({ apiKey }: { apiKey: string }) {
  if (!apiKey) return null

  return (
    <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-green-100 p-2">
          <Key className="h-5 w-5 text-green-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <p className="text-sm font-medium text-slate-900">OpenAI API Connected</p>
          </div>
          <p className="text-xs text-slate-600">
            Key: {apiKey.slice(0, 7)}...{apiKey.slice(-4)}
          </p>
        </div>
      </div>
    </Card>
  )
}
