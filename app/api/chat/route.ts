import { type NextRequest, NextResponse } from "next/server"

// POST /api/analyze
export async function POST(request: NextRequest) {
  try {
    const { apiKey, images, query } = await request.json()

    // Basic validation
    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 400 })
    }

    if (!images || images.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 })
    }

    // 🔹 Combined prompt for both bills and medical reports
    const systemPrompt = `
You are a professional document analyzer that determines whether an uploaded image is a shopping bill/receipt or a medical report.

Follow these rules exactly:
1. If it's a **shopping bill**, extract all items, prices, and totals.
2. If it's a **medical report**, summarize findings and provide dietary recommendations.
3. If it's neither, return {"error": "Unsupported document type"}.
4. Always return ONLY valid JSON — no markdown, no explanations.

Return format:
---
For bills:
{
  "type": "bill",
  "store": "store name or empty string",
  "items": [
    {"description": "item name", "price": 0.00}
  ],
  "subtotal": 0.00,
  "tax": 0.00,
  "total": 0.00
}

For medical reports:
{
  "type": "medical_report",
  "summary": "brief report summary",
  "key_findings": ["finding 1", "finding 2"],
  "recommendations": ["diet tip 1", "diet tip 2"],
  "concerns": ["health concern 1"]
}
---

If any field is missing or unreadable, use 0, an empty string, or an empty array.
`

    // 🔹 Construct content array
    const content: any[] = [
      {
        type: "text",
        text: `${systemPrompt}\nUser question: ${query || "Analyze this document."}`,
      },
    ]

    // 🔹 Add each image to the message content
    for (const image of images) {
      content.push({
        type: "image_url",
        image_url: {
          url: image.url,
          detail: "high",
        },
      })
    }

    // 🔹 Call OpenAI API with Vision model
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4-turbo",
        messages: [
          { role: "system", content: "You are a JSON-only document analysis assistant." },
          { role: "user", content },
        ],
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.error?.message || "OpenAI API request failed")
    }

    const data = await response.json()
    const analysisText = data.choices?.[0]?.message?.content || "{}"

    // 🔹 Clean and safely parse JSON
    let analysis
    try {
      const cleaned = analysisText.replace(/```json|```/g, "").trim()
      analysis = JSON.parse(cleaned)
    } catch (err) {
      analysis = { error: "Could not parse response", raw: analysisText }
    }

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error("Document analysis error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 500 }
    )
  }
}
