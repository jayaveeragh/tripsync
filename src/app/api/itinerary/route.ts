import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { destinations, source, numberOfDays, startDate, travelers } = await req.json();

    const prompt = `You are a professional travel planner. Create a detailed ${numberOfDays}-day travel itinerary for a trip from ${source} to ${destinations.join(", ")}.

Trip details:
- Source: ${source}
- Destinations: ${destinations.join(", ")}
- Number of days: ${numberOfDays}
- Start date: ${startDate}
- Number of travelers: ${travelers}

Create a day-by-day itinerary in valid JSON format. Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "day": 1,
    "date": "YYYY-MM-DD",
    "theme": "Arrival & City Exploration",
    "locations": [
      {
        "id": "unique-id",
        "name": "Place Name",
        "description": "Detailed description",
        "type": "attraction|restaurant|hotel|transport|activity",
        "time": "09:00 AM",
        "duration": "2 hours",
        "address": "Full address",
        "tips": "Helpful tip for visitors",
        "estimatedCost": "$20-30 per person"
      }
    ],
    "notes": "General notes for the day"
  }
]

Include:
- 4-6 locations/activities per day
- Mix of attractions, restaurants, and local experiences
- Realistic timing and travel durations
- Practical tips and cost estimates
- Must-visit landmarks for each destination
- Local food recommendations
- Return flight/transport on last day

Make the itinerary exciting, practical, and culturally enriching.`;

    const stream = await client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 8000,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      thinking: { type: "adaptive" } as any,
      messages: [{ role: "user", content: prompt }],
    });

    const response = await stream.finalMessage();
    const text = response.content.find((b) => b.type === "text")?.text || "[]";

    let itinerary;
    try {
      // Extract JSON if wrapped in markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
      const jsonStr = jsonMatch[1]?.trim() || text.trim();
      itinerary = JSON.parse(jsonStr);
    } catch {
      // Try to find JSON array directly
      const arrMatch = text.match(/\[[\s\S]*\]/);
      if (arrMatch) {
        itinerary = JSON.parse(arrMatch[0]);
      } else {
        throw new Error("Failed to parse itinerary JSON");
      }
    }

    return NextResponse.json({ itinerary });
  } catch (error) {
    console.error("Itinerary generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate itinerary. Please try again." },
      { status: 500 }
    );
  }
}
