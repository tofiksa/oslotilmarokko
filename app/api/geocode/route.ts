import { NextRequest, NextResponse } from "next/server";

// In-memory cache (per server instance) - In production, use Redis or similar
const MEMORY_CACHE: Record<string, { city?: string; country?: string; timestamp: number }> = {};
const RATE_LIMIT_MAP = new Map<string, { count: number; resetTime: number }>();

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 100; // 100 requests per 15 minutes
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Input validation
function validateCoordinates(lat: string, lon: string): boolean {
  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);
  
  // Check if coordinates are valid numbers
  if (isNaN(latNum) || isNaN(lonNum)) {
    return false;
  }
  
  // Check if coordinates are within valid ranges
  if (latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
    return false;
  }
  
  return true;
}

// Rate limiting function
function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const rateLimit = RATE_LIMIT_MAP.get(identifier);
  
  if (!rateLimit || now > rateLimit.resetTime) {
    // Reset or create new rate limit window
    RATE_LIMIT_MAP.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS
    });
    return true;
  }
  
  if (rateLimit.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  
  rateLimit.count++;
  return true;
}

// Clean up old cache entries
function cleanupCache() {
  const now = Date.now();
  Object.keys(MEMORY_CACHE).forEach(key => {
    if (now - MEMORY_CACHE[key].timestamp > CACHE_TTL_MS) {
      delete MEMORY_CACHE[key];
    }
  });
}

export async function GET(req: NextRequest) {
  try {
    // Get client identifier for rate limiting
    const clientId = req.headers.get('x-forwarded-for') || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    // Check rate limit
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { 
          error: "Rate limit exceeded", 
          message: "Too many requests. Please try again later." 
        }, 
        { status: 429 }
      );
    }
    
    // Get and validate query parameters
    const lat = req.nextUrl.searchParams.get("lat");
    const lon = req.nextUrl.searchParams.get("lon");
    
    if (!lat || !lon) {
      return NextResponse.json(
        { 
          error: "Missing parameters", 
          message: "Both 'lat' and 'lon' parameters are required" 
        }, 
        { status: 400 }
      );
    }
    
    // Validate coordinates
    if (!validateCoordinates(lat, lon)) {
      return NextResponse.json(
        { 
          error: "Invalid coordinates", 
          message: "Coordinates must be valid numbers within valid ranges" 
        }, 
        { status: 400 }
      );
    }
    
    // Create cache key with rounded coordinates
    const cacheKey = `${Number(lat).toFixed(5)},${Number(lon).toFixed(5)}`;
    
    // Check cache first
    if (MEMORY_CACHE[cacheKey] && 
        Date.now() - MEMORY_CACHE[cacheKey].timestamp < CACHE_TTL_MS) {
      const { city, country } = MEMORY_CACHE[cacheKey];
      return NextResponse.json({ city, country });
    }
    
    // Clean up old cache entries periodically
    if (Math.random() < 0.01) { // 1% chance to clean up
      cleanupCache();
    }
    
    // Fetch from external API with proper headers
    const geocodingUrl = new URL('https://nominatim.openstreetmap.org/reverse');
    geocodingUrl.searchParams.set('format', 'json');
    geocodingUrl.searchParams.set('lat', lat);
    geocodingUrl.searchParams.set('lon', lon);
    geocodingUrl.searchParams.set('zoom', '10');
    geocodingUrl.searchParams.set('addressdetails', '1');
    
    const response = await fetch(geocodingUrl.toString(), {
      headers: {
        'User-Agent': 'oslotilmarokko/1.0',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      // Add timeout
      signal: AbortSignal.timeout(10000) // 10 second timeout
    });
    
    if (!response.ok) {
      throw new Error(`Geocoding API responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Extract city and country with fallbacks
    const city = data.address?.city ||
                 data.address?.town ||
                 data.address?.village ||
                 data.address?.hamlet ||
                 data.address?.municipality ||
                 data.address?.county ||
                 null;
                 
    const country = data.address?.country || null;
    
    const result = { city, country };
    
    // Cache the result with timestamp
    MEMORY_CACHE[cacheKey] = {
      ...result,
      timestamp: Date.now()
    };
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error('Geocoding error:', error);
    
    // Return appropriate error response
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { 
          error: "Request timeout", 
          message: "Geocoding request timed out. Please try again." 
        }, 
        { status: 408 }
      );
    }
    
    return NextResponse.json(
      { 
        error: "Geocoding failed", 
        message: "Unable to fetch location data. Please try again later." 
      }, 
      { status: 500 }
    );
  }
} 