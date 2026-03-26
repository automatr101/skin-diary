import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'
import { Header } from '@/components/Header'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Gracefully handle local bypass
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id || 'test-user-bypass'

  let entries: any[] = []
  if (user) {
    const { data } = await supabase
      .from('entries')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
    entries = data || []
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto w-full p-6 pt-12">
        <h1 className="text-3xl font-bold mb-8">Your Skin Diary</h1>
        <DashboardClient userId={userId} initialEntries={entries} />
      </main>
    </div>
  )
}

