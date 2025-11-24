import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, requireStudent, createApiResponse, createErrorResponse } from '@/lib/api-auth'
import { changePasswordSchema } from '@/lib/validation'
import { verifyPassword, hashPassword } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const userPayload = authenticateRequest(request)
    requireStudent(userPayload)

    const body = await request.json()
    const validated = changePasswordSchema.parse(body)
    const { currentPassword, newPassword } = validated

    const user = await prisma.user.findUnique({
      where: { id: userPayload.userId },
      select: { id: true, passwordHash: true }
    })

    if (!user) {
      return createErrorResponse('User not found', 404)
    }

    const isMatch = await verifyPassword(currentPassword, user.passwordHash)
    if (!isMatch) {
      return createErrorResponse('Current password is incorrect', 401)
    }

    const newHash = await hashPassword(newPassword)

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash }
    })

    return createApiResponse(null, 'Password updated successfully')
  } catch (error) {
    console.error('Change password error:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }
    return createErrorResponse('Internal server error', 500)
  }
}
