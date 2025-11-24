import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyOtpSchema } from '@/lib/validation'
import { createApiResponse, createErrorResponse } from '@/lib/api-auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validatedData = verifyOtpSchema.parse(body)
    const { email, code } = validatedData

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return createErrorResponse('User not found', 404)
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        code,
        consumed: false,
        expiresAt: {
          gt: new Date()
        }
      }
    })

    if (!otpRecord) {
      return createErrorResponse('Invalid or expired OTP code', 400)
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true }
      }),
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { consumed: true }
      })
    ])

    return createApiResponse(
      null,
      'Email verified successfully'
    )
  } catch (error) {
    console.error('OTP verification error:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }
    
    return createErrorResponse('Internal server error', 500)
  }
}