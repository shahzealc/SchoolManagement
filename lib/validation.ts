import { z } from 'zod'
import { Role } from '@prisma/client'

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password is required'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.nativeEnum(Role).optional().default(Role.TEACHER),
})

export const verifyOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  code: z.string().length(6, 'OTP must be 6 digits'),
})

export const resendOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
})

// Student schemas
export const createStudentSchema = z.object({
  email: z.string().email('Invalid email address'),
  fullName: z.string().min(1, 'Full name is required'),
  className: z.string().min(1, 'Class name is required'),
  additionalInfo: z.record(z.any()).optional(),
})

export const updateStudentProfileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').optional(),
  className: z.string().min(1, 'Class name is required').optional(),
  additionalInfo: z.record(z.any()).optional(),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
})

export const getStudentsSchema = z.object({
  className: z.string().optional(),
  page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
})

// Type exports
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>
export type ResendOtpInput = z.infer<typeof resendOtpSchema>
export type CreateStudentInput = z.infer<typeof createStudentSchema>
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>
export type GetStudentsInput = z.infer<typeof getStudentsSchema>