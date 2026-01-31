import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'

export async function POST(request: NextRequest) {
  try {
    const { reminderTime } = await request.json()
    const userId = await getCurrentUserId()

    const profile = await prisma.profile.findFirst({
      where: { userId, isActive: false },
      orderBy: { createdAt: 'desc' },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Activate profile and set reminder time
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        isActive: true,
        reminderTime: reminderTime || '09:00',
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error confirming profile:', error)
    return NextResponse.json({ error: 'Failed to confirm profile' }, { status: 500 })
  }
}