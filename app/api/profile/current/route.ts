import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()

    const profile = await prisma.profile.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        identity: true,
        mva: true,
        visionAnchor: true,
        antiVisionAnchor: true,
        reminderTime: true,
      },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({ 
      profile: {
        identity: profile.identity,
        mva: profile.mva,
        visionAnchor: profile.visionAnchor,
        antiVisionAnchor: profile.antiVisionAnchor,
      },
      reminderTime: profile.reminderTime 
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}