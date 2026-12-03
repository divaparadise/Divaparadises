import { redirect } from 'next/navigation'

import { LogoutButton } from '@/components/logout-button'
import { createClient } from '@/lib/supabase/server'

// อ่าน cookie ผ่าน `createClient()` → ต้องเป็น blocking route (Next 16 cacheComponents)
export const instant = false

export default async function ProtectedPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims) {
    redirect('/auth/login')
  }

  return (
    <div className="flex flex-1 w-full flex-col bg-ink text-paper">
      <main className="flex flex-1 items-center justify-center gap-2">
        <p>
          Hello <span>{data.claims.email}</span>
        </p>
        <LogoutButton />
      </main>
    </div>
  )
}
