import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateOTP } from '@/lib/auth'
import { sendOtpEmail } from '@/lib/email'
import { registerSchema } from '@/lib/validation'
import { createApiResponse, createErrorResponse } from '@/lib/api-auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validatedData = registerSchema.parse(body)
    const { email, password, role } = validatedData

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return createErrorResponse('User with this email already exists', 400)
    }

    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        isEmailVerified: false,
      },
      select: {
        id: true,
        email: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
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
    }

    return createApiResponse(
      { user },
      'Registration successful. Please check your email for verification code.',
      201
    )
  } catch (error) {
    console.error('Registration error:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }
    
    return createErrorResponse('Internal server error', 500)
  }
}