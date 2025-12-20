import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { apiKey, images, query, mode } = await request.json()

    if (!apiKey || !images || images.length === 0) {
      return NextResponse.json({ error: "Missing API key or images" }, { status: 400 })
    }

    let systemPrompt = ""

    if (mode === "medical") {
      systemPrompt = `Analyze the medical report/document in the image(s) and extract important medical information.

Return ONLY a valid JSON object with this exact structure:
{
  "reportType": "type of report (e.g., Blood Test, Ultrasound, X-Ray, CT Scan)",
  "patientInfo": {
    "name": "patient name if visible",
    "age": 0,
    "gender": "Male/Female"
  },
  "testDate": "date of test",
  "testResults": [
    {
      "test": "test name",
      "value": "test value",
      "unit": "unit of measurement",
      "normalRange": "normal range if available",
      "status": "normal|high|low"
    }
  ],
  "keyFindings": ["finding 1", "finding 2"],
  "diagnosis": "diagnosis or impression if mentioned",
  "recommendations": ["recommendation 1", "recommendation 2"]
}

If you cannot analyze the medical report or the image doesn't contain medical information, return:
{
  "error": "not able to do"
}

Important:
- Only include the JSON object, no other text
- Extract all test results with their values and normal ranges
- Identify if values are normal, high, or low based on the ranges provided
- Include key findings and recommendations from the report
- If information is not available, omit that field or use null`
    } else if (mode === "nutrition") {
      systemPrompt = `Analyze the food items in the image(s) and provide nutritional information.

Return ONLY a valid JSON object with this exact structure:
{
  "dishName": "name of the dish",
  "ingredients": ["ingredient 1", "ingredient 2", "ingredient 3"],
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "fiber": 0,
  "sugar": 0
}

If you cannot analyze the nutritional content or the image doesn't contain food, return:
{
  "error": "not able to do"
}

Important:
- Only include the JSON object, no other text or explanation
- Identify the dish name accurately
- List the main ingredients you can identify from the image
- All nutritional values should be in grams except calories (kcal)
- Provide your best estimate based on visible food items
- If uncertain, still provide reasonable estimates rather than returning error`
    } else {
      systemPrompt = `Extract all items and their prices from the bill/receipt in the image.

Return ONLY a valid JSON object with this exact structure:
{
  "items": [
    {
      "description": "item name",
      "price": 0.00
    }
  ],
  "subtotal": 0.00,
  "tax": 0.00,
  "total": 0.00
}

Important:
- Only include the JSON object, no other text
- Extract ALL items with their prices
- Include subtotal, tax, and total if available
- Use 0 for missing values
- Price values should be numbers, not strings`
    }

    const content: any[] = [
      {
        type: "text",
        text: systemPrompt,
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
    const analysisText = data.choices[0]?.message?.content || '{"error": "not able to do"}'

    let analysis
    try {
      analysis = JSON.parse(analysisText)
    } catch {
      analysis = { error: "not able to do" }
    }

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze" }, { status: 500 })
  }
}
