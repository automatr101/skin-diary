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

  const handleUploadSubmit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (hasUploadedToday) {
      setErrorMsg("You've already uploaded today's entry.")
      return
    }

    setUploading(true)
    setErrorMsg('')

    try {
      // Basic client-side naive compression check/mock
      // In a more robust app, use something like browser-image-compression
      // Here we just limit size to 1MB theoretically, but actually let's upload as-is or use canvas.
      
      const fileExt = file.name.split('.').pop()
      const fileName = `${todayDateStr}.${fileExt}`
      const filePath = `${userId}/${fileName}`

      const { error: uploadError, data } = await supabase.storage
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

      setEntries([insertedData, ...entries])
    } catch (err: any) {
      setErrorMsg(err?.message || 'Upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Progress comparison (simplified)
  let progressComparison = 'Log a few days to see progress'
  if (entries.length >= 2) {
    // mock logic based on random length or real simple heuristic
    progressComparison = entries.length % 2 === 0 ? 'Improving' : 'No major change'
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Upload Section */}
      <section className="bg-gray-50 border border-gray-100 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center">
        {hasUploadedToday ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-accent-light rounded-full flex items-center justify-center mb-4 text-accent-dark text-2xl">
              ✓
            </div>
            <h2 className="text-xl font-medium mb-2">You're all set for today</h2>
            <p className="text-gray-500">Come back tomorrow to log your next entry.</p>
          </div>
        ) : (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 mx-auto soft-shadow text-2xl">
              📷
            </div>
            <h2 className="text-xl font-medium mb-3">Today's Check-in</h2>
            <p className="text-gray-500 mb-6">Take a clear photo of your face in good lighting to track your progress.</p>
            
            {errorMsg && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
                {errorMsg}
              </div>
            )}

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
              {uploading ? 'Uploading...' : 'Upload Today\'s Photo'}
            </label>
          </div>
        )}
      </section>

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
        <h2 className="text-xl font-bold mb-6">Timeline</h2>
        {entries.length === 0 ? (
          <p className="text-gray-500">No entries yet. Upload your first photo to get started!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {entries.map((entry) => (
              <div key={entry.id} className="group relative rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 soft-shadow">
                <div className="aspect-[4/5] bg-gray-200 w-full relative">
                  <img 
                    src={entry.image_url} 
                    alt={`Skin entry for ${entry.date}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <p className="text-white text-sm font-medium">{format(new Date(entry.date), 'MMMM d, yyyy')}</p>
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-500 tracking-wider">AI INSIGHT</span>
                    <span className="text-xs text-gray-400">{entry.date}</span>
                  </div>
                  <p className="text-sm text-gray-800">{entry.ai_feedback}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
