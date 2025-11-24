import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateStudentProfileSchema } from '@/lib/validation'
import {
  authenticateRequest,
  requireStudent,
  createApiResponse,
  createErrorResponse,
  AuthError
} from '@/lib/api-auth'

export async function GET(request: NextRequest) {
  try {
    const user = authenticateRequest(request)
    requireStudent(user)

    const studentUser = await prisma.user.findUnique({
      where: { id: user.userId },
      include: {
        studentProfile: {
          include: {
            createdByTeacher: {
              select: {
                id: true,
                email: true,
              }
            }
          }
        }
      }
    })

    if (!studentUser || !studentUser.studentProfile) {
      return createErrorResponse('Student profile not found', 404)
    }

    const responseData = {
      id: studentUser.id,
      email: studentUser.email,
      isEmailVerified: studentUser.isEmailVerified,
      createdAt: studentUser.createdAt,
      profile: {
        id: studentUser.studentProfile.id,
        fullName: studentUser.studentProfile.fullName,
        className: studentUser.studentProfile.className,
        additionalInfo: studentUser.studentProfile.additionalInfo,
        createdAt: studentUser.studentProfile.createdAt,
        updatedAt: studentUser.studentProfile.updatedAt,
      },
      createdByTeacher: studentUser.studentProfile.createdByTeacher,
    }

    return createApiResponse(responseData)
  } catch (error) {
    console.error('Get student profile error:', error)

    if (error instanceof AuthError) {
      return createErrorResponse(error.message, error.statusCode)
    }

    return createErrorResponse('Internal server error', 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = authenticateRequest(request)
    requireStudent(user)

    const body = await request.json()

    const validatedData = updateStudentProfileSchema.parse(body)

    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: user.userId }
    })

    if (!existingProfile) {
      return createErrorResponse('Student profile not found', 404)
    }

    // Update student profile
    const updatedProfile = await prisma.studentProfile.update({
      where: { userId: user.userId },
      data: validatedData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            isEmailVerified: true,
            createdAt: true,
          }
        },
        createdByTeacher: {
          select: {
            id: true,
            email: true,
          }
        }
      }
    })

    const responseData = {
      id: updatedProfile.user.id,
      email: updatedProfile.user.email,
      isEmailVerified: updatedProfile.user.isEmailVerified,
      createdAt: updatedProfile.user.createdAt,
      profile: {
        id: updatedProfile.id,
        fullName: updatedProfile.fullName,
        className: updatedProfile.className,
        additionalInfo: updatedProfile.additionalInfo,
        createdAt: updatedProfile.createdAt,
        updatedAt: updatedProfile.updatedAt,
      },
      createdByTeacher: updatedProfile.createdByTeacher,
    }

    return createApiResponse(
      responseData,
      'Profile updated successfully'
    )
  } catch (error) {
    console.error('Update student profile error:', error)

    if (error instanceof AuthError) {
      return createErrorResponse(error.message, error.statusCode)
    }

    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }

    return createErrorResponse('Internal server error', 500)
  }
}