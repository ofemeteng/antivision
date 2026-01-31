import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'

export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()

    // Delete all user data
    await prisma.checkIn.deleteMany({ where: { userId } })
    await prisma.profile.deleteMany({ where: { userId } })
    await prisma.conversation.deleteMany({ where: { userId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error resetting data:', error)
    return NextResponse.json({ error: 'Failed to reset' }, { status: 500 })
  }
}