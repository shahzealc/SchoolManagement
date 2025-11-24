'use client'

import React, { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'

interface LoginForm {
  email: string
  password: string
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>()

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        addToast('Login successful!', 'success')
        
        // Redirect to intended page or dashboard
        const redirectTo = searchParams.get('redirect') || '/dashboard'
        
        // Small delay to ensure cookie is set, then redirect
        setTimeout(() => {
          window.location.href = redirectTo
        }, 100)
      } else {
        const message = result.error || result.message || 'Login failed'
        addToast(message, 'error')

        // If the server indicates email isn't verified, show resend/verify options
        if (typeof message === 'string' && /verify/i.test(message)) {
          setUnverifiedEmail(data.email)
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      addToast('An error occurred during login', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const goToVerify = () => {
    if (!unverifiedEmail) return
    // Navigate to verify page with email param
    const url = `/verify-otp?email=${encodeURIComponent(unverifiedEmail)}`
    window.location.href = url
  }

  return (
    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address',
            },
          })}
          error={errors.email?.message}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          {...register('password', {
            required: 'Password is required',
          })}
          error={errors.password?.message}
        />
      </div>

      <div>
        <Button
          type="submit"
          className="w-full"
          loading={isLoading}
          disabled={isLoading}
        >
          Sign in
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
            Sign up
          </Link>
        </p>
      </div>

      {unverifiedEmail && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 p-4 rounded">
          <p className="text-sm text-yellow-800">Your email is not verified. Complete verification to login.</p>
          <div className="mt-2 flex space-x-2">
            <Button type="button" onClick={goToVerify}>Verify Email</Button>
          </div>
        </div>
      )}
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            School Management System
          </p>
        </div>
        
        <Suspense fallback={<div>Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}