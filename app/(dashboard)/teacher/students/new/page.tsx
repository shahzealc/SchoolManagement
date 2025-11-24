"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { CLASS_OPTIONS } from '@/lib/classLevels'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'

type FormValues = {
  email: string
  fullName: string
  className: string
}

export default function NewStudentPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [isCreating, setIsCreating] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>()

  const onSubmit = async (data: FormValues) => {
    setIsCreating(true)
    try {
      const res = await fetch('/api/teacher/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (res.ok) {
        addToast('Student created', 'success')
        router.push('/teacher/students')
      } else {
        addToast(result.error || 'Failed to create student', 'error')
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Create student error', err)
      addToast('An error occurred', 'error')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Add New Student</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-6 rounded shadow">
        <Input
          label="Email"
          type="email"
          {...register('email', { required: 'Email is required' })}
          error={errors.email?.message}
        />

        <Input
          label="Full Name"
          type="text"
          {...register('fullName', { required: 'Full name is required' })}
          error={errors.fullName?.message}
        />

        <Select
          label="Class"
          {...register('className', { required: 'Class is required' })}
          options={CLASS_OPTIONS}
          id="class-select"
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" loading={isCreating} disabled={isCreating}>
            Create Student
          </Button>
        </div>
      </form>
    </div>
  )
}
