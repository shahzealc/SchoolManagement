import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOTP } from '@/lib/auth'
import { sendOtpEmail } from '@/lib/email'
import { resendOtpSchema } from '@/lib/validation'
import { createApiResponse, createErrorResponse } from '@/lib/api-auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validatedData = resendOtpSchema.parse(body)
    const { email } = validatedData

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return createErrorResponse('User not found', 404)
    }

    if (user.isEmailVerified) {
      return createErrorResponse('Email is already verified', 400)
    }

    // Check for recent OTP requests (rate limiting)
    const recentOtp = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        createdAt: {
          gt: new Date(Date.now() - 60 * 1000)
        }
      }
    })

    if (recentOtp) {
      return createErrorResponse('Please wait before requesting a new OTP', 429)
    }

    // Invalidate existing OTPs
    await prisma.otpCode.updateMany({
      where: {
        userId: user.id,
        consumed: false
      },
      data: {
        consumed: true
      }
    })

    const otpCode = generateOTP()
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES || '10') * 60 * 1000))

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        code: otpCode,
        expiresAt,
      }
    })

    try {
      await sendOtpEmail(email, otpCode)
    } catch (emailError) {
      console.error('Failed to send OTP email:', emailError)
      return createErrorResponse('Failed to send OTP email', 500)
    }

    return createApiResponse(
      null,
      'OTP sent successfully'
    )
  } catch (error) {
    console.error('Resend OTP error:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }
    
    return createErrorResponse('Internal server error', 500)
  }
}