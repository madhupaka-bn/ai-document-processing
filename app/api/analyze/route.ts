import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { apiKey, images, query } = await request.json()

    if (!apiKey || !images || images.length === 0) {
      return NextResponse.json({ error: "Missing API key or images" }, { status: 400 })
    }

    const content: any[] = [
      {
        type: "text",
        text: `You are a bill and receipt analyzer. Extract all items and prices from the image(s).

Return ONLY a valid JSON object with this exact structure:
{
  "items": [
    {"description": "item name", "price": 0.00},
    {"description": "item name", "price": 0.00}
  ],
  "subtotal": 0.00,
  "tax": 0.00,
  "total": 0.00,
  "store": "store name if visible"
}

Important:
- Only include the JSON object, no other text
- Extract actual item names and prices from the bill
- If a field is not visible, use 0 or empty string
- For medical reports or non-shopping documents, return {"error": "Not a shopping bill"}

User question: ${query}`,
      },
    ]

    // Add each image to the content
    for (const image of images) {
      content.push({
        type: "image_url",
        image_url: {
          url: image.url,
          detail: "high",
        },
      })
    }

    // Call OpenAI API with vision capabilities
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4-turbo",
        messages: [
          {
            role: "user",
            content,
          },
        ],
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || "OpenAI API error")
    }

    const data = await response.json()
    const analysisText = data.choices[0]?.message?.content || "{}"

    let analysis
    try {
      analysis = JSON.parse(analysisText)
    } catch {
      analysis = { error: "Could not parse bill data", raw: analysisText }
    }

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Analysis failed" }, { status: 500 })
  }
}
