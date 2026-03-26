'use client'

import { signout } from '@/app/auth/actions'
import Link from 'next/link'

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
      <Link href="/dashboard" className="font-semibold text-xl tracking-tight">
        Skin Diary
      </Link>
      <form action={signout}>
        <button className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
          Sign out
        </button>
      </form>
    </header>
  )
}
