'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'

interface Entry {
  id: string
  user_id: string
  image_url: string
  date: string
  ai_feedback: string
  created_at: string
}

const FEEDBACK_MOCKS = [
  'Your skin looks consistent today.',
  'Slight breakout visible. Stay hydrated!',
  'Texture appears smoother than yesterday.',
  'Looking glowing today. Keep up the routine!',
  'A bit of redness detected. Consider a soothing serum.',
  'Pores seem minimized. Great progress.',
]

function getRandomFeedback() {
  return FEEDBACK_MOCKS[Math.floor(Math.random() * FEEDBACK_MOCKS.length)]
}

export default function DashboardClient({
  userId,
  initialEntries,
}: {
  userId: string
  initialEntries: Entry[]
}) {
  const [entries, setEntries] = useState<Entry[]>(initialEntries)
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const supabase = createClient()
  
  const todayDateStr = format(new Date(), 'yyyy-MM-dd')
  const hasUploadedToday = entries.some((e) => e.date === todayDateStr)

  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)

  const handleUploadSubmit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (hasUploadedToday) {
      setErrorMsg("You've already uploaded today's entry.")
      return
    }

    setUploading(true)
    setErrorMsg('')
    setIsScanning(true)
    setScanProgress(0)

    // Simulate analysis progress
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 300)

    try {
      // Local Bypass Mode (No Supabase Auth required)
      if (userId === 'test-user-bypass') {
        const fakeUrl = URL.createObjectURL(file)
        const fakeEntry = {
          id: Math.random().toString(),
          user_id: userId,
          image_url: fakeUrl,
          date: todayDateStr,
          ai_feedback: getRandomFeedback(),
          created_at: new Date().toISOString()
        }
        
        await new Promise(r => setTimeout(r, 3000)) // delay for analysis feel
        clearInterval(interval)
        setEntries([fakeEntry, ...entries])
        return 
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${todayDateStr}.${fileExt}`
      const filePath = `${userId}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('skin-images')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage
        .from('skin-images')
        .getPublicUrl(filePath)

      const imageUrl = publicUrlData.publicUrl

      const newEntry = {
        user_id: userId,
        image_url: imageUrl,
        date: todayDateStr,
        ai_feedback: getRandomFeedback(),
      }

      const { data: insertedData, error: dbError } = await supabase
        .from('entries')
        .insert(newEntry)
        .select()
        .single()

      if (dbError) throw dbError

      clearInterval(interval)
      setEntries([insertedData, ...entries])
    } catch (err: any) {
      setErrorMsg(err?.message || 'Upload failed')
    } finally {
      clearInterval(interval)
      setUploading(false)
      setIsScanning(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const RECOMMENDED_PRODUCTS = [
    { name: 'CeraVe Hydrating Cleanser', type: 'Cleanser', price: '$15' },
    { name: 'Niacinamide 10% + Zinc 1%', type: 'Serum', price: '$8' },
    { name: 'La Roche-Posay Anthelios SPF 50', type: 'Sunscreen', price: '$22' }
  ]

  // Progress comparison (simplified)
  let progressComparison = 'Log a few days to see progress'
  if (entries.length >= 2) {
    progressComparison = entries.length % 2 === 0 ? 'Improving' : 'Consistency is Key'
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Upload & Scanning Section */}
      <section className="bg-gray-50 border border-gray-100 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center overflow-hidden">
        {isScanning ? (
          <div className="w-full max-w-sm flex flex-col items-center">
            <div className="w-48 h-64 bg-gray-200 rounded-2xl overflow-hidden relative mb-4">
              <div className="scan-line" />
              <div className="absolute inset-0 bg-accent/20 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold mb-2">Analyzing Texture...</h2>
            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-4">
              <div 
                className="bg-accent h-full transition-all duration-300" 
                style={{ width: `${scanProgress}%` }}
              />
            </div>
            <p className="text-gray-500 text-sm italic">Identifying pores, hydration levels, and texture consistency...</p>
          </div>
        ) : hasUploadedToday ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-accent-light rounded-full flex items-center justify-center mb-4 text-accent-dark text-2xl">
              ✓
            </div>
            <h2 className="text-xl font-medium mb-2">Analysis Complete</h2>
            <p className="text-gray-500">Your results have been logged to the timeline below.</p>
          </div>
        ) : (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 mx-auto soft-shadow text-2xl">
              📸
            </div>
            <h2 className="text-xl font-medium mb-3">Today's Check-in</h2>
            <p className="text-gray-500 mb-6 font-sans">Get a clarity check on your progress.</p>
            
            <input 
              type="file" 
              accept="image/jpeg, image/png" 
              onChange={handleUploadSubmit}
              disabled={uploading}
              ref={fileInputRef}
              className="hidden"
              id="upload-input"
            />
            <label 
              htmlFor="upload-input"
              className={`block w-full text-white px-6 py-4 rounded-xl font-medium cursor-pointer transition-all ${
                uploading ? 'bg-gray-400' : 'bg-black hover:bg-gray-800 hover:scale-[1.02] active:scale-95 soft-shadow'
              }`}
            >
              Start AI Face Scan
            </label>
          </div>
        )}
      </section>

      {/* Recommended Routine (Products Section) */}
      {entries.length > 0 && (
        <section className="bg-white border border-gray-100 rounded-2xl p-6 soft-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="text-xl">🧴</div>
            <h2 className="text-lg font-bold">Recommended Routine</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {RECOMMENDED_PRODUCTS.map((prod) => (
              <div key={prod.name} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-accent/30 transition-colors group cursor-pointer">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 leading-none">{prod.type}</span>
                <h3 className="font-semibold text-sm mb-1 mt-1 group-hover:text-accent transition-colors">{prod.name}</h3>
                <p className="text-xs text-gray-500 font-medium">{prod.price}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Progress Section */}
      {entries.length > 0 && (
        <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 soft-shadow">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-1">Status</h3>
            <p className="text-2xl font-medium">{progressComparison}</p>
          </div>
          <div className="text-right">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-1">Streak</h3>
            <p className="text-2xl font-medium">{entries.length} {entries.length === 1 ? 'day' : 'days'}</p>
          </div>
        </section>
      )}

      {/* Timeline Section */}
      <section>
        <h2 className="text-xl font-bold mb-6">Timeline History</h2>
        {entries.length === 0 ? (
          <p className="text-gray-500">No entries yet. Start your first scan to begin.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {entries.map((entry) => (
              <div key={entry.id} className="group flex flex-col rounded-3xl overflow-hidden bg-white border border-gray-100 soft-shadow hover:translate-y-[-4px] transition-all duration-300">
                <div className="aspect-[4/5] bg-gray-100 relative">
                  <img 
                    src={entry.image_url} 
                    alt={`Skin entry for ${entry.date}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-black/40 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                      Analysis Log
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-gray-300 tracking-[0.2em] uppercase leading-none">Insight</span>
                    <span className="text-xs font-semibold text-gray-500 italic">{format(new Date(entry.date), 'MMM d, yyyy')}</span>
                  </div>
                  <p className="text-sm text-gray-900 leading-relaxed font-medium">"{entry.ai_feedback}"</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

