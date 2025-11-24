'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'

interface OtpForm {
  code: string
}

function VerifyOtpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [email, setEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpForm>()

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    } else {
      router.push('/login')
    }
  }, [searchParams, router])

  const onSubmit = async (data: OtpForm) => {
    if (!email) return

    setIsLoading(true)
    
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          code: data.code,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        addToast('Email verified successfully!', 'success')
        router.push('/login')
      } else {
        addToast(result.error || 'Verification failed', 'error')
      }
    } catch (error) {
      console.error('OTP verification error:', error)
      addToast('An error occurred during verification', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (!email) return

    setIsResending(true)
    
    try {
      const response = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()

      if (response.ok) {
        addToast('OTP sent successfully!', 'success')
      } else {
        addToast(result.error || 'Failed to resend OTP', 'error')
      }
    } catch (error) {
      console.error('Resend OTP error:', error)
      addToast('An error occurred while resending OTP', 'error')
    } finally {
      setIsResending(false)
    }
  }

  if (!email) {
    return null // Will redirect to login
  }

  return (
    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Input
          label="Verification Code"
          type="text"
          placeholder="Enter 6-digit code"
          maxLength={6}
          {...register('code', {
            required: 'Verification code is required',
            pattern: {
              value: /^\d{6}$/,
              message: 'Code must be 6 digits',
            },
          })}
          error={errors.code?.message}
          helperText="Enter the 6-digit code sent to your email"
        />
      </div>

      <div>
        <Button
          type="submit"
          className="w-full"
          loading={isLoading}
          disabled={isLoading}
        >
          Verify Email
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Didn't receive the code?{' '}
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isResending}
            className="font-medium text-blue-600 hover:text-blue-500 disabled:opacity-50"
          >
            {isResending ? 'Sending...' : 'Resend'}
          </button>
        </p>
      </div>
    </form>
  )
}

export default function VerifyOtpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Verify your email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We've sent a 6-digit code to your email
          </p>
        </div>
        
        <Suspense fallback={<div>Loading...</div>}>
          <VerifyOtpForm />
        </Suspense>
      </div>
    </div>
  )
}