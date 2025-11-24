import { NextRequest } from 'next/server'
import { Role } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateStrongPassword } from '@/lib/auth'
import { sendStudentInviteEmail } from '@/lib/email'
import { createStudentSchema, getStudentsSchema } from '@/lib/validation'
import {
  authenticateRequest,
  requireTeacher,
  createApiResponse,
  createErrorResponse,
  AuthError
} from '@/lib/api-auth'

export async function POST(request: NextRequest) {
  try {
    const user = authenticateRequest(request)
    requireTeacher(user)

    const teacher = await prisma.user.findUnique({
      where: { id: user.userId }
    })

    if (!teacher?.isEmailVerified) {
      return createErrorResponse('Please verify your email before creating students', 403)
    }

    const body = await request.json()

    const validatedData = createStudentSchema.parse(body)
    const { email, fullName, className, additionalInfo } = validatedData

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return createErrorResponse('A user with this email already exists', 400)
    }

    const password = generateStrongPassword()
    const passwordHash = await hashPassword(password)

    const autoVerifyStudents = process.env.AUTO_VERIFY_STUDENTS === 'true'

    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const studentUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: Role.STUDENT,
          isEmailVerified: autoVerifyStudents,
        }
      })

      // Create student profile
      const studentProfile = await tx.studentProfile.create({
        data: {
          userId: studentUser.id,
          fullName,
          className,
          additionalInfo,
          createdByTeacherId: user.userId,
        }
      })

      return { studentUser, studentProfile }
    })

    // Send invite email with credentials
    try {
      await sendStudentInviteEmail(email, password, teacher.email)
    } catch (emailError) {
      console.error('Failed to send student invite email:', emailError)
    }

    const responseData = {
      id: result.studentUser.id,
      email: result.studentUser.email,
      role: result.studentUser.role,
      isEmailVerified: result.studentUser.isEmailVerified,
      profile: {
        id: result.studentProfile.id,
        fullName: result.studentProfile.fullName,
        className: result.studentProfile.className,
        additionalInfo: result.studentProfile.additionalInfo,
        createdAt: result.studentProfile.createdAt,
      }
    }

    return createApiResponse(
      responseData,
      'Student created successfully. Invitation email sent.',
      201
    )
  } catch (error) {
    console.error('Create student error:', error)

    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid input data', 400, error)
    }

    return createErrorResponse('Internal server error', 500)
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = authenticateRequest(request)
    requireTeacher(user)

    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())

    const { className, page, limit } = getStudentsSchema.parse(queryParams)

    const skip = (page - 1) * limit

    const [students, totalCount] = await Promise.all([
      prisma.studentProfile.findMany({
        where: {
          className
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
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
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
      }),
      prisma.studentProfile.count({
        where: {
          className
        }
      })
    ])

    const classNames = await prisma.studentProfile.findMany({
      select: {
        className: true
      },
      distinct: ['className'],
      orderBy: {
        className: 'asc'
      }
    })

    const responseData = {
      students: students.map(student => ({
        id: student.user.id,
        email: student.user.email,
        isEmailVerified: student.user.isEmailVerified,
        createdAt: student.user.createdAt,
        profile: {
          id: student.id,
          fullName: student.fullName,
          className: student.className,
          additionalInfo: student.additionalInfo,
          createdAt: student.createdAt,
          updatedAt: student.updatedAt,
        },
        createdByTeacher: student.createdByTeacher,
      })),
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
      availableClasses: classNames.map(c => c.className),
    }

    return createApiResponse(responseData)
  } catch (error) {
    console.error('Get students error:', error)

    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse('Invalid query parameters', 400, error)
    }

    return createErrorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = authenticateRequest(request)
    requireTeacher(user)

    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return createErrorResponse('studentId query parameter is required', 400)
    }

    await prisma.$transaction(async (tx) => {
      await tx.studentProfile.deleteMany({
        where: { userId: studentId }
      })
      await tx.user.delete({
        where: { id: studentId }
      })
    })

    return createApiResponse(null, 'Student removed successfully')
  } catch (error) {
    console.error('Remove student error:', error)
    if (error instanceof AuthError) {
      return createErrorResponse(error.message, error.statusCode)
    }
    return createErrorResponse('Internal server error', 500)
  }
}