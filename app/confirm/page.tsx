'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Profile {
  identity: string
  mva: string
  visionAnchor: string
  antiVisionAnchor: string
}

export default function Confirm() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [reminderTime, setReminderTime] = useState('09:00')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const response = await fetch('/api/profile/current')
      if (response.ok) {
        const data = await response.json()
        if (data.profile) {
          setProfile(data.profile)
          if (data.reminderTime) {
            setReminderTime(data.reminderTime)
          }
        } else {
          router.push('/')
        }
      } else {
        router.push('/')
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      router.push('/')
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirm = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/profile/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderTime }),
      })

      if (!response.ok) throw new Error('Failed to confirm')

      router.push('/dashboard')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to save. Please try again.')
    } finally {
      setIsSaving(false)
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Transformation Profile</h2>
          <p className="text-gray-600">Review and confirm your identity-based action plan</p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-sm font-semibold text-orange-600 mb-2">YOUR IDENTITY</h3>
            <p className="text-2xl font-bold text-gray-900">{profile.identity}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-sm font-semibold text-orange-600 mb-2">MINIMUM VIABLE ACTION</h3>
            <p className="text-xl text-gray-900">{profile.mva}</p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200">
            <h3 className="text-sm font-semibold text-green-700 mb-2">✨ YOUR VISION</h3>
            <p className="text-gray-900">{profile.visionAnchor}</p>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 border-2 border-red-200">
            <h3 className="text-sm font-semibold text-red-700 mb-2">⚠️ YOUR ANTI-VISION</h3>
            <p className="text-gray-900">{profile.antiVisionAnchor}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Set Daily Reminder</h3>
          <p className="text-gray-600 mb-4">When would you like your daily check-in?</p>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
          />
        </div>

        <button
          onClick={handleConfirm}
          disabled={isSaving}
          className="w-full bg-orange-600 text-white px-6 py-4 rounded-xl text-lg font-bold hover:bg-orange-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Start My Transformation Journey →'}
        </button>
      </div>
    </div>
  )
}