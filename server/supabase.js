import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

const baseOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, baseOptions)
  : null

export async function getUserFromToken(token) {
  if (!supabase) {
    return { error: 'Supabase is not configured on the server.' }
  }

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    return { error: 'Invalid or expired session.' }
  }

  return { user: data.user }
}

export function createUserClient(token) {
  if (!isSupabaseConfigured) return null

  return createClient(supabaseUrl, supabaseAnonKey, {
    ...baseOptions,
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  })
}
