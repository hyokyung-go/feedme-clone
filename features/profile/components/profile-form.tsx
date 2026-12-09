'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { updateDisplayName, type UpdateProfileState } from '../server/actions'

const initialState: UpdateProfileState = { error: null, saved: false }

export function ProfileForm({ email, displayName }: { email: string; displayName: string | null }) {
  const [state, formAction, pending] = useActionState(updateDisplayName, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" value={email} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display_name">표시 이름</Label>
        <Input id="display_name" name="display_name" defaultValue={displayName ?? ''} maxLength={50} />
      </div>
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.saved && !pending && <p className="text-sm text-muted-foreground">저장했습니다</p>}
      <Button type="submit" disabled={pending}>
        {pending ? '저장 중...' : '저장'}
      </Button>
    </form>
  )
}
