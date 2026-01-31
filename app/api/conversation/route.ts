import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUserId } from '@/lib/session'
import { callOpenRouter, PROFILE_GENERATION_PROMPT } from '@/lib/openrouter'

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()

    const messages = await prisma.conversation.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    })

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Error fetching conversation:', error)
    return NextResponse.json({ error: 'Failed to fetch conversation' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()
    const userId = await getCurrentUserId()

    // Save user message
    await prisma.conversation.create({
      data: {
        userId,
        role: 'user',
        content: message,
      },
    })

    // Get conversation history
    const history = await prisma.conversation.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    })

    // Call AI with full history
    const aiResponse = await callOpenRouter(
      history.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      PROFILE_GENERATION_PROMPT
    )

    // Check if response is JSON (profile ready)
    let profileReady = false
    try {
      const parsed = JSON.parse(aiResponse)
      if (parsed.ready) {
        // Save profile
        const profile = await prisma.profile.findFirst({
          where: { userId, isActive: false },
        })

        if (profile) {
          await prisma.profile.update({
            where: { id: profile.id },
            data: {
              identity: parsed.identity,
              mva: parsed.mva,
              visionAnchor: parsed.visionAnchor,
              antiVisionAnchor: parsed.antiVisionAnchor,
            },
          })
        }

        profileReady = true
      }
    } catch {
      // Not JSON, save as regular message
      await prisma.conversation.create({
        data: {
          userId,
          role: 'assistant',
          content: aiResponse,
        },
      })
    }

    return NextResponse.json({ 
      response: aiResponse, 
      profileReady 
    })
  } catch (error) {
    console.error('Error in conversation:', error)
    return NextResponse.json({ error: 'Failed to process message' }, { status: 500 })
  }
}