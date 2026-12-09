'use server'

import { revalidatePath } from 'next/cache'

import { getCurrentUser } from '@/features/auth/server'
import { createClient } from '@/lib/supabase/server'

export type UpdateProfileState = { error: string | null; saved: boolean }

export async function updateDisplayName(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const user = await getCurrentUser()
  if (!user) return { error: '로그인이 필요합니다', saved: false }

  const raw = formData.get('display_name')
  const displayName = typeof raw === 'string' ? raw.trim() : ''

  const supabase = await createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName || null })
    .eq('id', user.id)
  if (error) return { error: error.message, saved: false }

  revalidatePath('/settings')
  return { error: null, saved: true }
}
