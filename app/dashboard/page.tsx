'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle } from 'lucide-react'

interface Profile {
  id: string
  identity: string
  mva: string
  visionAnchor: string
  antiVisionAnchor: string
}

interface CheckIn {
  date: string
  completed: boolean
}

export default function Dashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [streak, setStreak] = useState(0)
  const [todayCheckIn, setTodayCheckIn] = useState<CheckIn | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (response.ok) {
        const data = await response.json()
        if (data.profile) {
          setProfile(data.profile)
          setStreak(data.streak || 0)
          setTodayCheckIn(data.todayCheckIn || null)
        } else {
          router.push('/')
        }
      } else {
        router.push('/')
      }
    } catch (error) {
      console.error('Error loading dashboard:', error)
      router.push('/')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCheckIn = async (completed: boolean) => {
    try {
      const response = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      })

      if (!response.ok) throw new Error('Failed to check in')

      router.push(`/checkin-response?completed=${completed}`)
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to check in. Please try again.')
    }
  }

  const handleReset = async () => {
    if (confirm('Are you sure you want to reset? This will delete all your data.')) {
      try {
        const response = await fetch('/api/reset', {
          method: 'POST',
        })

        if (response.ok) {
          router.push('/')
        }
      } catch (error) {
        console.error('Error resetting:', error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-orange-600">Loading...</div>
      </div>
    )
  }

  if (!profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <nav className="px-6 py-4 flex justify-between items-center border-b border-orange-200 bg-white/50 backdrop-blur-sm">
        <div className="text-2xl font-bold text-orange-900">Antivision</div>
        <button
          onClick={handleReset}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Reset
        </button>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {/* Streak Display */}
        <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl p-8 text-white text-center mb-8 shadow-lg">
          <div className="text-6xl font-black mb-2">{streak}</div>
          <div className="text-xl font-semibold">Day Streak 🔥</div>
        </div>

        {/* Profile */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-sm font-semibold text-orange-600 mb-2">YOUR IDENTITY</h3>
            <p className="text-xl font-bold text-gray-900">{profile.identity}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-sm font-semibold text-orange-600 mb-2">DAILY ACTION</h3>
            <p className="text-xl font-bold text-gray-900">{profile.mva}</p>
          </div>
        </div>

        {/* Today's Check-in */}
        {!todayCheckIn ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Today's Check-in</h3>
            <p className="text-gray-600 mb-8">Did you complete your minimum viable action today?</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={() => handleCheckIn(true)}
                className="flex items-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-green-700 transition-colors shadow-lg"
              >
                <CheckCircle2 size={24} />
                Yes, I did it!
              </button>
              <button
                onClick={() => handleCheckIn(false)}
                className="flex items-center gap-2 bg-gray-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-700 transition-colors shadow-lg"
              >
                <XCircle size={24} />
                Not today
              </button>
            </div>
          </div>
        ) : (
          <div className={`rounded-2xl shadow-lg p-8 text-center ${
            todayCheckIn.completed 
              ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200' 
              : 'bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-200'
          }`}>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              {todayCheckIn.completed ? '✅ Check-in Complete!' : '📋 Check-in Recorded'}
            </h3>
            <p className="text-gray-600">
              {todayCheckIn.completed 
                ? 'Great work! See you tomorrow.' 
                : 'Tomorrow is a new opportunity.'}
            </p>
          </div>
        )}

        {/* Vision Reminders */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200">
            <h3 className="text-sm font-semibold text-green-700 mb-2">✨ MOVING TOWARD</h3>
            <p className="text-gray-900">{profile.visionAnchor}</p>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 border-2 border-red-200">
            <h3 className="text-sm font-semibold text-red-700 mb-2">⚠️ MOVING AWAY FROM</h3>
            <p className="text-gray-900">{profile.antiVisionAnchor}</p>
          </div>
        </div>
      </div>
    </div>
  )
}