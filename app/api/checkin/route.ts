import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'
import { callOpenRouter, CHECKIN_SYSTEM_PROMPT } from '@/lib/openrouter'
import { calculateStreak } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { completed } = await request.json()
    const userId = await getCurrentUserId()

    const profile = await prisma.profile.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    })

    if (!profile) {
      return NextResponse.json({ error: 'No active profile found' }, { status: 404 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Get existing check-ins for streak calculation
    const existingCheckIns = await prisma.checkIn.findMany({
      where: { userId, profileId: profile.id },
      orderBy: { date: 'desc' },
    })

    const streak = calculateStreak(existingCheckIns)

    // Generate AI response
    const systemPrompt = CHECKIN_SYSTEM_PROMPT(
      completed,
      streak,
      profile.identity,
      profile.mva
    )

    const aiResponse = await callOpenRouter([
      { 
        role: 'user', 
        content: completed ? 'I completed my MVA today!' : 'I did not complete my MVA today.' 
      }
    ], systemPrompt)

    // Create check-in
    await prisma.checkIn.create({
      data: {
        userId,
        profileId: profile.id,
        date: today,
        completed,
        aiResponse,
      },
    })

    return NextResponse.json({ 
      success: true, 
      response: aiResponse 
    })
  } catch (error) {
    console.error('Error creating check-in:', error)
    return NextResponse.json({ error: 'Failed to create check-in' }, { status: 500 })
  }
}