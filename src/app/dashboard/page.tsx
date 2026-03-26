import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'
import { Header } from '@/components/Header'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  // Fetch entries sorted newest -> oldest
  const { data: entries, error } = await supabase
    .from('entries')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto w-full p-6 pt-12">
        <h1 className="text-3xl font-bold mb-8">Your Skin Diary</h1>
        <DashboardClient userId={user.id} initialEntries={entries || []} />
      </main>
    </div>
  )
}
