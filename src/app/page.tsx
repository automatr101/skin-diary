import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between p-6 max-w-5xl mx-auto w-full">
        <div className="font-semibold text-xl tracking-tight">Skin Diary</div>
        <Link 
          href="/dashboard" 
          className="text-sm font-medium hover:text-gray-600 transition-colors"
        >
          Log in
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-3xl mx-auto w-full mt-20 mb-32">
        <div className="inline-block mb-6 px-3 py-1 bg-accent-light/50 text-accent-dark rounded-full text-sm font-medium">
          Start your skincare journey
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
          Track your skin.<br />See real progress.
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-xl">
          Upload a daily photo, track your texture over time, and build consistency
          with simple AI-driven insights. No noise, just your progress.
        </p>
        <Link 
          href="/dashboard" 
          className="bg-black text-white px-8 py-4 rounded-full font-medium text-lg hover:bg-gray-800 transition-all smooth-transition hover:scale-105 active:scale-95 soft-shadow"
        >
          Get Started
        </Link>
      </main>

      {/* Features */}
      <section className="bg-gray-50 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 text-center md:text-left">
            <div>
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0 soft-shadow text-2xl">
                📸
              </div>
              <h3 className="font-semibold text-xl mb-3">Daily Tracking</h3>
              <p className="text-gray-500 leading-relaxed">
                Log your skin once a day. Keep yourself accountable to your routine.
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0 soft-shadow text-2xl">
                ✨
              </div>
              <h3 className="font-semibold text-xl mb-3">AI Feedback</h3>
              <p className="text-gray-500 leading-relaxed">
                Get simple, encouraging feedback on your daily uploads to stay motivated.
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0 soft-shadow text-2xl">
                🗓️
              </div>
              <h3 className="font-semibold text-xl mb-3">Visual Progress</h3>
              <p className="text-gray-500 leading-relaxed">
                A clean, minimal timeline to compare how your skin evolves.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-400 text-sm border-t border-gray-100">
        <p>© {new Date().getFullYear()} Skin Diary. All rights reserved.</p>
      </footer>
    </div>
  )
}
