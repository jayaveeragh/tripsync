import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { type, destinations, numberOfDays, travelers, currency } = await req.json();

    let prompt = "";

    if (type === "accommodations") {
      prompt = `You are a travel expert. Recommend 6 diverse accommodation options for a ${numberOfDays}-day trip to ${destinations.join(", ")} for ${travelers} traveler(s).

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "id": "acc-1",
    "name": "Hotel/Property Name",
    "type": "hotel|hostel|apartment|resort|villa|guesthouse",
    "rating": 4.5,
    "pricePerNight": "$150-200",
    "location": "Neighborhood/Area",
    "amenities": ["WiFi", "Pool", "Gym", "Breakfast"],
    "description": "Detailed description of the property",
    "platform": "booking|airbnb|agoda|hotels|expedia|google",
    "bookingUrl": "https://www.booking.com/searchresults.html?ss=${encodeURIComponent(destinations[0])}",
    "pros": ["Great location", "Value for money"]
  }
]

Include:
- Mix of budget ($50-100), mid-range ($100-250), and luxury ($250+) options
- Different platforms: Booking.com, Airbnb, Agoda, Hotels.com, Expedia
- Realistic properties with actual neighborhood names
- Specific amenities relevant to the destination
- Generate actual booking.com/airbnb/agoda search URLs for the destination
- For bookingUrl use: booking.com for hotels, airbnb.com for apartments/villas, agoda.com for Asian destinations`;
    } else if (type === "vehicles") {
      prompt = `You are a travel expert. Recommend 5 vehicle rental options for a ${numberOfDays}-day trip to ${destinations.join(", ")} for ${travelers} traveler(s).

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "id": "veh-1",
    "type": "car|suv|van|motorcycle|scooter|bus|taxi",
    "name": "Vehicle Model/Name",
    "company": "Rental Company Name",
    "pricePerDay": "$45-60",
    "capacity": 5,
    "features": ["AC", "GPS", "Automatic", "Full Insurance"],
    "description": "Description of the vehicle option",
    "platform": "rentalcars|kayak|hertz|avis|budget|local",
    "bookingUrl": "https://www.rentalcars.com/",
    "pros": ["Comfortable", "Good for families"]
  }
]

Include:
- Mix of budget and premium options
- Appropriate vehicles for ${destinations.join(", ")} terrain and roads
- Local rental companies alongside international brands
- Realistic price ranges for the destination
- Booking URLs to rentalcars.com, kayak.com, or local services`;
    } else if (type === "food") {
      prompt = `You are a culinary travel expert. Recommend 8 food spots for a trip to ${destinations.join(", ")}.

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "id": "food-1",
    "name": "Restaurant/Place Name",
    "cuisine": "Cuisine Type",
    "type": "restaurant|cafe|street-food|fine-dining|bakery|bar",
    "rating": 4.5,
    "priceRange": "$|$$|$$$|$$$$",
    "location": "Area/Neighborhood",
    "mustTry": ["Dish 1", "Dish 2", "Dish 3"],
    "description": "Detailed description",
    "openHours": "8:00 AM - 10:00 PM",
    "platform": "tripadvisor|yelp|zomato|google|opentable",
    "reviewUrl": "https://www.tripadvisor.com/Search?q=${encodeURIComponent(destinations[0])}+restaurants",
    "pros": ["Authentic flavors", "Great ambiance"]
  }
]

Include:
- Mix of street food, casual, and fine dining
- Must-try local dishes for each destination
- Well-known local restaurants and hidden gems
- TripAdvisor/Yelp/Zomato review URLs
- Accurate price ranges for the destination`;
    } else if (type === "shopping") {
      prompt = `You are a shopping travel expert. Recommend 6 shopping destinations for a trip to ${destinations.join(", ")}.

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "id": "shop-1",
    "name": "Shopping Destination Name",
    "type": "mall|market|bazaar|boutique|souvenir|outlet",
    "location": "Area/Address",
    "specialties": ["Item 1", "Item 2", "Item 3"],
    "description": "Detailed description",
    "priceRange": "budget|mid-range|luxury",
    "openHours": "10:00 AM - 9:00 PM",
    "tips": ["Tip 1", "Tip 2"]
  }
]

Include:
- Mix of local markets, malls, and specialty stores
- Unique local items to buy
- Bargaining tips for markets
- Best souvenirs and local products
- Areas known for specific goods`;
    } else {
      return NextResponse.json({ error: "Invalid recommendation type" }, { status: 400 });
    }

    const stream = await client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 6000,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      thinking: { type: "adaptive" } as any,
      messages: [{ role: "user", content: prompt }],
    });

    const response = await stream.finalMessage();
    const text = response.content.find((b) => b.type === "text")?.text || "[]";

    let recommendations;
    try {
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
      const jsonStr = jsonMatch[1]?.trim() || text.trim();
      recommendations = JSON.parse(jsonStr);
    } catch {
      const arrMatch = text.match(/\[[\s\S]*\]/);
      if (arrMatch) {
        recommendations = JSON.parse(arrMatch[0]);
      } else {
        throw new Error("Failed to parse recommendations JSON");
      }
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Recommendations generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations. Please try again." },
      { status: 500 }
    );
  }
}
