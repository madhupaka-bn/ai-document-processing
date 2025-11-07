import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { apiKey, images, messages, query } = await request.json()

    if (!apiKey || !images || !messages) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const systemMessage = {
      role: "system",
      content: `You are a helpful document analysis assistant specialized in bills, receipts, and medical reports.
      
When answering questions:
1. Reference the items, prices, and totals from the bill
2. Provide factual, concise answers based on the document
3. For bills: discuss spending, items purchased, store, total cost
4. For medical reports: explain findings, tests, and recommendations
5. Avoid listing raw text - instead interpret and discuss the data contextually
6. Keep responses clear and conversational`,
    }

    const openaiMessages = [
      systemMessage,
      ...messages.map((msg: any) => {
        if (msg.role === "user") {
          const content: any[] = [
            {
              type: "text",
              text: msg.content,
            },
          ]

          // Add images only to the first user message
          if (messages.indexOf(msg) === 0) {
            for (const image of images) {
              content.push({
                type: "image_url",
                image_url: {
                  url: image.url,
                  detail: "high",
                },
              })
            }
          }

          return {
            role: "user",
            content,
          }
        }

        return {
          role: msg.role,
          content: msg.content,
        }
      }),
    ]

    // Call OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4-turbo",
        messages: openaiMessages,
        max_tokens: 1500,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || "OpenAI API error")
    }

    const data = await response.json()
    const chatResponse = data.choices[0]?.message?.content || "No response available"

    return NextResponse.json({ response: chatResponse })
  } catch (error) {
    console.error("Chat error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Chat failed" }, { status: 500 })
  }
}
