import { NextResponse } from "next/server";

export const revalidate = 3600;

const FALLBACK = { rating: 5.0, userRatingCount: 98 };

export async function GET() {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return NextResponse.json({ ...FALLBACK, source: "fallback" });
  }

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri",
        },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) throw new Error(`Places API ${res.status}`);
    const data = await res.json();
    return NextResponse.json({
      rating: data.rating ?? FALLBACK.rating,
      userRatingCount: data.userRatingCount ?? FALLBACK.userRatingCount,
      googleMapsUri: data.googleMapsUri ?? null,
      source: "google",
    });
  } catch {
    return NextResponse.json({ ...FALLBACK, source: "fallback" });
  }
}
