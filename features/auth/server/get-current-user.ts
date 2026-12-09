import { createClient } from '@/lib/supabase/server'

export type CurrentUser = { id: string; email: string | undefined }

// 서버에서 서명을 검증한 JWT claims 기준의 현재 사용자. 없으면 null.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims) return null
  return { id: data.claims.sub, email: data.claims.email }
}
