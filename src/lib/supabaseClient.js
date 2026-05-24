import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase environment variables. ' +
    'Please copy .env.example to .env.local and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)

/** Public URL helper for Supabase Storage images */
export function getImageUrl(path) {
  if (!path) return null
  // If it's already a full URL, return as-is
  if (path.startsWith('http')) return path
  const { data } = supabase.storage.from('destinations').getPublicUrl(path)
  return data?.publicUrl ?? null
}
