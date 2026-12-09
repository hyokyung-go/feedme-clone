import { createClient } from '@/lib/supabase/server'

export type Profile = {
  email: string
  display_name: string | null
  created_at: string
  updated_at: string
}

// RLS가 본인 행만 돌려준다. 행이 없으면 null.
export async function getMyProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('email, display_name, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}
