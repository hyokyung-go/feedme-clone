'use client'

import { useRouter } from 'next/navigation'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function SignOutButton() {
  const router = useRouter()

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    // 공유 헤더(서버 레이아웃)가 로그아웃 상태를 바로 반영하도록 서버 UI를 다시 그린다.
    router.replace('/')
    router.refresh()
  }

  return (
    <Button variant="ghost" size="sm" onClick={signOut}>
      로그아웃
    </Button>
  )
}
