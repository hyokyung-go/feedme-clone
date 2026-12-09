import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '../server'
import { SignOutButton } from './sign-out-button'

const linkClass = buttonVariants({ variant: 'ghost', size: 'sm' })

// 공유 헤더의 인증 영역. 서버에서 검증한 사용자 기준으로 그린다.
export async function AuthNav() {
  const user = await getCurrentUser()

  if (!user) {
    return (
      <Link href="/auth/login" className={linkClass}>
        로그인
      </Link>
    )
  }

  return (
    <>
      <Link href="/settings" className={linkClass}>
        설정
      </Link>
      <SignOutButton />
    </>
  )
}
