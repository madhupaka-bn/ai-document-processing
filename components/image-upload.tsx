"use client"

import type React from "react"

import { useState } from "react"
import { Upload, X, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ImageUploadProps {
  onUpload: (images: { name: string; url: string; type: string }[]) => void
}

export default function ImageUpload({ onUpload }: ImageUploadProps) {
  const [uploadedImages, setUploadedImages] = useState<{ name: string; url: string; type: string }[]>([])
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (files: FileList) => {
    const newImages: { name: string; url: string; type: string }[] = []

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const url = e.target?.result as string
          newImages.push({
            name: file.name,
            url,
            type: file.type,
          })

          if (newImages.length === Array.from(files).filter((f) => f.type.startsWith("image/")).length) {
            setUploadedImages((prev) => [...prev, ...newImages])
          }
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }

  return (
    <div className="space-y-4">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors ${
          isDragging ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50 hover:border-slate-400"
        }`}
      >
        <Upload className="mb-3 h-8 w-8 text-slate-400" />
        <p className="text-center">
          <span className="font-semibold text-slate-900">Click to upload</span>
          <span className="text-slate-600"> or drag and drop</span>
        </p>
        <p className="text-xs text-slate-500 mt-1">PNG, JPG, GIF up to 10MB</p>
        <input type="file" multiple accept="image/*" onChange={handleFileInput} className="hidden" />
      </label>

      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Uploaded files ({uploadedImages.length})</p>
          <div className="space-y-2">
            {uploadedImages.map((img, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg bg-slate-50 p-3 border border-slate-200"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-slate-700 truncate">{img.name}</span>
                </div>
                <button
                  onClick={() => removeImage(idx)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <Button
            onClick={() => onUpload(uploadedImages)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
          >
            Analyze Documents
          </Button>
        </div>
      )}
    </div>
  )
}
