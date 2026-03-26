import Link from 'next/link'
import { login, signup } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const errorMsg = params.error

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-gray-50 p-6">
      <Link href="/" className="absolute top-8 left-8 font-semibold text-lg tracking-tight hover:text-gray-600 transition-colors">
        Skin Diary
      </Link>
      
      <div className="w-full max-w-md bg-white p-8 rounded-2xl soft-shadow">
        <h1 className="text-2xl font-bold mb-2 text-center">Welcome Back</h1>
        <p className="text-gray-500 text-center mb-8">Sign in or create an account to continue.</p>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 text-center">
            {errorMsg}
          </div>
        )}

        {/* Email Form */}
        <form className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email</label>
            <input 
              id="email" 
              name="email" 
              type="email" 
              required 
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              required 
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
            />
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <button 
              formAction={login} 
              className="w-full bg-black text-white px-4 py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors"
            >
              Log in
            </button>
            <button 
              formAction={signup} 
              className="w-full bg-white text-black border border-gray-200 px-4 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Sign up
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}


