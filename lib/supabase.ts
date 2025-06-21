import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Location = {
  id: number
  latitude: number
  longitude: number
  timestamp: string
  city?: string
  country?: string
  notes?: string
  image_url?: string
  image_name?: string
  created_at: string
  avatar_id?: number
  avatar?: {
    id: number
    name: string
    hair_style: string
    hair_color: string
    skin_tone: string
    eye_color: string
    clothing: string
    clothing_color: string
    accessory: string
    created_at: string
  }
}
