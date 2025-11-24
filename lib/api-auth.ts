import { NextRequest } from 'next/server'
import { verifyJWTServer, JWTPayload } from './auth'
import { Role } from '@prisma/client'

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload
}

export class AuthError extends Error {
  constructor(message: string, public statusCode: number = 401) {
    super(message)
    this.name = 'AuthError'
  }
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  const tokenCookie = request.cookies.get('auth-token')
  if (tokenCookie) {
    return tokenCookie.value
  }

  return null
}

export function authenticateRequest(request: NextRequest): JWTPayload {
  const token = getTokenFromRequest(request)
  
  if (!token) {
    throw new AuthError('No authentication token provided')
  }

  try {
    return verifyJWTServer(token)
  } catch (error) {
    throw new AuthError('Invalid or expired token')
  }
}

export function requireRole(user: JWTPayload, allowedRoles: Role[]): void {
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError('Insufficient permissions', 403)
  }
}

export function requireTeacher(user: JWTPayload): void {
  requireRole(user, [Role.TEACHER])
}

export function requireStudent(user: JWTPayload): void {
  requireRole(user, [Role.STUDENT])
}

export function createApiResponse<T>(
  data: T,
  message?: string,
  statusCode: number = 200
) {
  return Response.json(
    {
      success: statusCode < 400,
      data,
      message,
    },
    { status: statusCode }
  )
}

export function createErrorResponse(
  message: string,
  statusCode: number = 400,
  details?: any
) {
  return Response.json(
    {
      success: false,
      error: message,
      details,
    },
    { status: statusCode }
  )
}