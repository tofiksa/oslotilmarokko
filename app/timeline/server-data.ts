import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function fetchTimelineData(journeyId: string) {
  // Only select the fields needed for the timeline
  const { data: locations, error: locationsError } = await supabase
    .from("locations")
    .select("id, latitude, longitude, timestamp, city, country, notes, image_url, image_name, created_at, avatar_id, avatar:avatars(id, name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory, created_at)")
    .eq("journey_id", journeyId)
    .order("timestamp", { ascending: false });

  const { data: avatars, error: avatarsError } = await supabase
    .from("avatars")
    .select("id, name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory, created_at")
    .eq("journey_id", journeyId);

  return {
    locations: locations || [],
    avatars: avatars || [],
    locationsError,
    avatarsError,
  };
} 