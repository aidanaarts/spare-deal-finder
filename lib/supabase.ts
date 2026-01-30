import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our data
export type Restaurant = {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string | null
  website: string | null
  created_at: string
}

export type Deal = {
  id: string
  restaurant_id: string
  title: string
  description: string | null
  days_of_week: string[]
  start_time: string
  end_time: string
  is_active: boolean
  created_at: string
}