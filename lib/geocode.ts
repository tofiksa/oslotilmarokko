// Shared geocoding utility for reverse geocoding with persistent cache and rate limiting
// Usage: import { reverseGeocode } from "@/lib/geocode";

const MEMORY_CACHE: Record<string, { city?: string; country?: string }> = {};
const QUEUE: Array<() => void> = [];
let lastRequestTime = 0;
let isProcessing = false;

const STORAGE_KEY = "geocodeCache_v1";
const RATE_LIMIT_MS = 1100; // 1.1s to be safe

function getCache(): Record<string, { city?: string; country?: string }> {
  if (typeof window === "undefined") return MEMORY_CACHE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return MEMORY_CACHE;
}

function setCache(cache: Record<string, { city?: string; country?: string }>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {}
}

function updateCache(key: string, value: { city?: string; country?: string }) {
  MEMORY_CACHE[key] = value;
  if (typeof window !== "undefined") {
    const cache = getCache();
    cache[key] = value;
    setCache(cache);
  }
}

function enqueue(fn: () => void) {
  QUEUE.push(fn);
  processQueue();
}

function processQueue() {
  if (isProcessing || QUEUE.length === 0) return;
  const now = Date.now();
  const wait = Math.max(0, RATE_LIMIT_MS - (now - lastRequestTime));
  isProcessing = true;
  setTimeout(() => {
    const fn = QUEUE.shift();
    if (fn) fn();
    lastRequestTime = Date.now();
    isProcessing = false;
    if (QUEUE.length > 0) processQueue();
  }, wait);
}

export function reverseGeocode(
  lat: number,
  lon: number
): Promise<{ city?: string; country?: string }> {
  const cacheKey = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  const cache = getCache();
  if (cache[cacheKey]) return Promise.resolve(cache[cacheKey]);

  return new Promise((resolve) => {
    enqueue(async () => {
      // Check cache again in case it was filled while waiting
      const freshCache = getCache();
      if (freshCache[cacheKey]) {
        resolve(freshCache[cacheKey]);
        return;
      }
      try {
        // Use the local API route instead of Nominatim directly
        const res = await fetch(
          `/api/geocode?lat=${lat}&lon=${lon}`
        );
        if (!res.ok) throw new Error("Geocoding failed");
        const data = await res.json();
        const { city, country } = data;
        const result = { city, country };
        updateCache(cacheKey, result);
        resolve(result);
      } catch (e) {
        resolve({});
      }
    });
  });
} 