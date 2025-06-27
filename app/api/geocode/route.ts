import { NextRequest, NextResponse } from "next/server";

// In-memory cache (per server instance)
const MEMORY_CACHE: Record<string, { city?: string; country?: string }> = {};
let lastRequestTime = 0;
const RATE_LIMIT_MS = 1100; // 1.1s to be safe

export async function GET(req: NextRequest) {
  const lat = req.nextUrl.searchParams.get("lat");
  const lon = req.nextUrl.searchParams.get("lon");
  if (!lat || !lon) {
    return NextResponse.json({ error: "Missing lat/lon" }, { status: 400 });
  }
  const cacheKey = `${Number(lat).toFixed(5)},${Number(lon).toFixed(5)}`;
  if (MEMORY_CACHE[cacheKey]) {
    return NextResponse.json(MEMORY_CACHE[cacheKey]);
  }
  // Rate limiting
  const now = Date.now();
  const wait = Math.max(0, RATE_LIMIT_MS - (now - lastRequestTime));
  if (wait > 0) {
    await new Promise((res) => setTimeout(res, wait));
  }
  lastRequestTime = Date.now();
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
      { headers: { "User-Agent": "oslotilmarokko/1.0" } }
    );
    if (!res.ok) throw new Error("Geocoding failed");
    const data = await res.json();
    const city =
      data.address.city ||
      data.address.town ||
      data.address.village ||
      data.address.hamlet ||
      data.address.municipality;
    const country = data.address.country;
    const result = { city, country };
    MEMORY_CACHE[cacheKey] = result;
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({}, { status: 500 });
  }
} 