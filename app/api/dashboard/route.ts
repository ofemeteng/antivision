import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'
import { calculateStreak } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()

    const profile = await prisma.profile.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        identity: true,
        mva: true,
        visionAnchor: true,
        antiVisionAnchor: true,
      },
    })

    if (!profile) {
      return NextResponse.json({ error: 'No active profile found' }, { status: 404 })
    }

    const checkIns = await prisma.checkIn.findMany({
      where: { userId, profileId: profile.id },
      orderBy: { date: 'desc' },
      select: {
        date: true,
        completed: true,
      },
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayCheckIn = checkIns.find(c => {
      const checkInDate = new Date(c.date)
      checkInDate.setHours(0, 0, 0, 0)
      return checkInDate.getTime() === today.getTime()
    })

    const streak = calculateStreak(checkIns)

    return NextResponse.json({
      profile,
      checkIns: checkIns.map(c => ({
        date: c.date.toISOString().split('T')[0],
        completed: c.completed,
      })),
      streak,
      todayCheckIn: todayCheckIn ? {
        date: todayCheckIn.date.toISOString().split('T')[0],
        completed: todayCheckIn.completed,
      } : null,
    })
  } catch (error) {
    console.error('Error fetching dashboard:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 })
  }
}