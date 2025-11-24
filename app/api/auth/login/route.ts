import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, signJWT } from '@/lib/auth'
import { loginSchema } from '@/lib/validation'
import { createErrorResponse } from '@/lib/api-auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const validatedData = loginSchema.parse(body)
    const { email, password } = validatedData

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        isEmailVerified: true,
      }
    })

    if (!user) {
      return createErrorResponse('Invalid email or password', 401)
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash)
    if (!isValidPassword) {
      return createErrorResponse('Invalid email or password', 401)
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      return createErrorResponse('Please verify your email before logging in', 401)
    }

    // Generate JWT
    const token = signJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        }
      }
    },
      { status: 200 })

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    console.log('Login successful, token set in cookie')

    return response
  } catch (error) {
    console.error('Login error:', error)

    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }

    return createErrorResponse('Internal server error', 500)
  }
}