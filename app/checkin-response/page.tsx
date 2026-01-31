'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CheckInResponse() {
  const router = useRouter()
  const [response, setResponse] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadResponse()
  }, [])

  const loadResponse = async () => {
    try {
      const response = await fetch(`/api/checkin/response`)
      if (response.ok) {
        const data = await response.json()
        setResponse(data.response || '')
      }
    } catch (error) {
      console.error('Error loading response:', error)
      setResponse('Great job checking in! Keep up the momentum.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 p-6 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Coach's Response
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="flex gap-1 justify-center">
                <div className="w-3 h-3 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-3 h-3 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-3 h-3 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <p className="text-gray-900 text-lg leading-relaxed">{response}</p>
            </div>
          )}

          <button
            onClick={() => router.push('/dashboard')}
            className="w-full bg-orange-600 text-white px-6 py-4 rounded-xl text-lg font-bold hover:bg-orange-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}