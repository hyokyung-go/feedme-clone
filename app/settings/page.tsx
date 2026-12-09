import { redirect } from 'next/navigation'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/features/auth/server'
import { ProfileForm } from '@/features/profile'
import { getMyProfile } from '@/features/profile/server'

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login?next=/settings')

  const profile = await getMyProfile(user.id)
  if (!profile) redirect('/auth/login?next=/settings')

  return (
    <div className="flex flex-1 w-full justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle className="font-medium text-lg tracking-normal">설정</CardTitle>
            <CardDescription>프로필의 표시 이름을 바꿀 수 있습니다</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm email={profile.email} displayName={profile.display_name} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
