import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'
import { callOpenRouter, DISCOVERY_SYSTEM_PROMPT } from '@/lib/openrouter'

export async function POST(request: NextRequest) {
  try {
    const { resolution } = await request.json()

    if (!resolution || typeof resolution !== 'string') {
      return NextResponse.json({ error: 'Resolution is required' }, { status: 400 })
    }

    // Get or create user
    const userId = await getCurrentUserId()

    // Start AI conversation
    const systemPrompt = DISCOVERY_SYSTEM_PROMPT(resolution)
    const aiResponse = await callOpenRouter([
      { role: 'user', content: `My resolution is: ${resolution}` }
    ], systemPrompt)

    // Save conversation
    await prisma.conversation.create({
      data: {
        userId,
        role: 'assistant',
        content: aiResponse,
      },
    })

    // Create inactive profile
    await prisma.profile.create({
      data: {
        userId,
        resolution,
        identity: 'pending',
        mva: 'pending',
        visionAnchor: 'pending',
        antiVisionAnchor: 'pending',
        isActive: false,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error starting profile:', error)
    return NextResponse.json({ error: 'Failed to start' }, { status: 500 })
  }
}