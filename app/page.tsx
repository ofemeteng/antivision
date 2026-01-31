'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Target, Sparkles, Calendar } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const [resolution, setResolution] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleStart = async () => {
    if (!resolution.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/profile/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolution }),
      })

      if (!response.ok) throw new Error('Failed to start')

      router.push('/discovery')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to start. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <nav className="px-6 py-4">
        <div className="text-2xl font-bold text-orange-900">Antivision</div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="inline-block bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
          Transform Resolutions into Identity
        </div>
        
        <h1 className="text-6xl md:text-7xl font-black text-gray-900 mb-6 leading-tight">
          Stop Setting Goals.<br />
          <span className="text-orange-600">Start Becoming.</span>
        </h1>
        
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
          92% of New Year's resolutions fail. Not yours. We use AI psychology to transform vague goals into lasting identity change.
        </p>

        {/* Resolution Input */}
        <div className="max-w-xl mx-auto mb-8">
          <input
            type="text"
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            placeholder="What's your resolution? (e.g., I want to get in shape)"
            className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:border-orange-500 focus:outline-none shadow-sm"
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleStart()}
          />
        </div>

        <button
          onClick={handleStart}
          disabled={!resolution.trim() || isLoading}
          className="bg-orange-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-orange-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg"
        >
          {isLoading ? 'Starting...' : 'Transform Your Resolution →'}
        </button>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 text-left">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-orange-200">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Target className="text-orange-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Vision & Anti-Vision</h3>
            <p className="text-gray-600">Paint a vivid picture of your ideal future AND the future you're running from.</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-orange-200">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="text-orange-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Identity-Based Change</h3>
            <p className="text-gray-600">Transform from "I want to do X" to "I am someone who does X" with minimum viable actions.</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-orange-200">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Calendar className="text-orange-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Adaptive Accountability</h3>
            <p className="text-gray-600">AI check-ins that meet you where you are, celebrating wins and reframing setbacks.</p>
          </div>
        </div>
      </div>
    </div>
  )
}