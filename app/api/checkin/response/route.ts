import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()

    const profile = await prisma.profile.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    })

    if (!profile) {
      return NextResponse.json({ error: 'No active profile found' }, { status: 404 })
    }

    // Get today's check-in
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const checkIn = await prisma.checkIn.findFirst({
      where: {
        userId,
        profileId: profile.id,
        date: today,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!checkIn) {
      return NextResponse.json({ error: 'Check-in not found' }, { status: 404 })
    }

    return NextResponse.json({ 
      response: checkIn.aiResponse || 'Great job checking in!' 
    })
  } catch (error) {
    console.error('Error fetching check-in response:', error)
    return NextResponse.json({ error: 'Failed to fetch response' }, { status: 500 })
  }
}