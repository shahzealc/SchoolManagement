'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { CLASS_OPTIONS } from '@/lib/classLevels'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'

interface StudentProfile {
  id: string
  email: string
  isEmailVerified: boolean
  createdAt: string
  profile: {
    id: string
    fullName: string
    className: string
    additionalInfo: any
    createdAt: string
    updatedAt: string
  }
  createdByTeacher: {
    id: string
    email: string
  }
}

interface UpdateProfileForm {
  fullName: string
  className: string
}

export default function StudentProfilePage() {
  const { addToast } = useToast()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isChanging, setIsChanging] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileForm>()

  const {
    register: registerPw,
    handleSubmit: handleSubmitPw,
    reset: resetPw,
    formState: { errors: pwErrors },
  } = useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>()

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/student/me')
      const result = await response.json()

      if (response.ok) {
        setProfile(result.data)
        reset({
          fullName: result.data.profile.fullName,
          className: result.data.profile.className,
        })
      } else {
        addToast(result.error || 'Failed to fetch profile', 'error')
      }
    } catch (error) {
      console.error('Fetch profile error:', error)
      addToast('An error occurred while fetching profile', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleUpdateProfile = async (data: UpdateProfileForm) => {
    setIsUpdating(true)
    
    try {
      const response = await fetch('/api/student/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        addToast('Profile updated successfully!', 'success')
        setProfile(result.data)
        setIsEditing(false)
      } else {
        addToast(result.error || 'Failed to update profile', 'error')
      }
    } catch (error) {
      console.error('Update profile error:', error)
      addToast('An error occurred while updating profile', 'error')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleCancelEdit = () => {
    if (profile) {
      reset({
        fullName: profile.profile.fullName,
        className: profile.profile.className,
      })
    }
    setIsEditing(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Profile not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Personal Information</h2>
        </div>
        
        <div className="px-6 py-4 space-y-6">
          {isEditing ? (
            <form onSubmit={handleSubmit(handleUpdateProfile)} className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                {...register('fullName', {
                  required: 'Full name is required',
                })}
                error={errors.fullName?.message}
              />

              <Select
                label="Class"
                {...register('className', {
                  required: 'Class is required',
                })}
                options={CLASS_OPTIONS}
                id="profile-class-select"
              />

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={isUpdating}
                  disabled={isUpdating}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <p className="mt-1 text-sm text-gray-900">{profile.profile.fullName}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <div className="mt-1 flex items-center">
                  <p className="text-sm text-gray-900">{profile.email}</p>
                  <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    profile.isEmailVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {profile.isEmailVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Class</label>
                <p className="mt-1 text-sm text-gray-900">{profile.profile.className}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Created By</label>
                <p className="mt-1 text-sm text-gray-900">{profile.createdByTeacher.email}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Account Created</label>
                <p className="mt-1 text-sm text-gray-900">{formatDate(profile.createdAt)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Last Updated</label>
                <p className="mt-1 text-sm text-gray-900">{formatDate(profile.profile.updatedAt)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      {isEditing?(
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Change Password</h2>
          {!isChangingPassword ? (
            <Button onClick={() => setIsChangingPassword(true)}>Change Password</Button>
          ) : (
            <Button variant="outline" onClick={() => { setIsChangingPassword(false); resetPw(); }}>Cancel</Button>
          )}
        </div>

        <div className="px-6 py-4">
          {isChangingPassword ? (
            <form onSubmit={handleSubmitPw(async (data) => {
              if (data.newPassword !== data.confirmPassword) {
                addToast('New password and confirm password do not match', 'error')
                return
              }

              setIsChanging(true)
              try {
                const resp = await fetch('/api/student/change-password', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ currentPassword: data.currentPassword, newPassword: data.newPassword }),
                })
                const result = await resp.json()
                if (resp.ok) {
                  addToast('Password updated successfully', 'success')
                  setIsChangingPassword(false)
                  resetPw()
                } else {
                  addToast(result.error || 'Failed to change password', 'error')
                }
              } catch (err) {
                console.error('Change password failed', err)
                addToast('An error occurred while changing password', 'error')
              } finally {
                setIsChanging(false)
              }
            })} className="space-y-4">
              <Input label="Current Password" type="password" {...registerPw('currentPassword', { required: 'Current password is required' })} error={pwErrors.currentPassword?.message} />
              <Input label="New Password" type="password" {...registerPw('newPassword', { required: 'New password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} error={pwErrors.newPassword?.message} />
              <Input label="Confirm New Password" type="password" {...registerPw('confirmPassword', { required: 'Confirm password is required' })} error={pwErrors.confirmPassword?.message} />

              <div className="flex justify-end">
                <Button type="submit" loading={isChanging} disabled={isChanging}>Update Password</Button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-gray-500 px-2">Click Change Password to update your account password. You will need to provide your current password.</p>
          )}
        </div>
      </div>
      ):(null)}
      
    </div>
  )
}