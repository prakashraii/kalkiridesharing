import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import { useAuth } from '../store/auth'
import {
  emptyPasswordForm,
  toPasswordPayload,
  toProfileForm,
  toProfilePayload,
  validatePasswordForm,
  validateProfileForm,
  type AdminProfile,
  type PasswordForm,
  type ProfileForm,
} from '../models/settings'
import type { FieldErrors } from '../models/options'

export function useSettingsViewModel() {
  const qc = useQueryClient()
  const setAdmin = useAuth((s) => s.setAdmin)
  const [profile, setProfile] = useState<ProfileForm>({ name: '', email: '' })
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({})
  const [password, setPassword] = useState<PasswordForm>(emptyPasswordForm())
  const [passwordErrors, setPasswordErrors] = useState<FieldErrors>({})

  const me = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => (await api.get<AdminProfile>('/auth/me')).data,
  })

  useEffect(() => {
    if (me.data) {
      setProfile(toProfileForm(me.data))
      setAdmin(me.data)
    }
  }, [me.data, setAdmin])

  const saveProfile = useMutation({
    mutationFn: (payload: ReturnType<typeof toProfilePayload>) =>
      api.patch<AdminProfile>('/auth/me', payload),
    onSuccess: ({ data }) => {
      qc.setQueryData(['auth', 'me'], data)
      setAdmin(data)
      setProfile(toProfileForm(data))
      setProfileErrors({})
      toastSuccess('Profile updated')
    },
    onError: (err) => toastError(err, 'Could not save profile'),
  })

  const savePassword = useMutation({
    mutationFn: (payload: ReturnType<typeof toPasswordPayload>) => api.patch('/auth/password', payload),
    onSuccess: () => {
      setPassword(emptyPasswordForm())
      setPasswordErrors({})
      toastSuccess('Password updated')
    },
    onError: (err) => toastError(err, 'Could not update password'),
  })

  function resetProfile() {
    if (me.data) setProfile(toProfileForm(me.data))
    setProfileErrors({})
  }

  function resetPassword() {
    setPassword(emptyPasswordForm())
    setPasswordErrors({})
  }

  function submitProfile() {
    const next = validateProfileForm(profile)
    setProfileErrors(next)
    if (Object.keys(next).length) return
    saveProfile.mutate(toProfilePayload(profile))
  }

  function submitPassword() {
    const next = validatePasswordForm(password)
    setPasswordErrors(next)
    if (Object.keys(next).length) return
    savePassword.mutate(toPasswordPayload(password))
  }

  return {
    admin: me.data,
    isLoading: me.isLoading,
    isError: me.isError,
    profile,
    setProfile,
    profileErrors,
    password,
    setPassword,
    passwordErrors,
    resetProfile,
    resetPassword,
    submitProfile,
    submitPassword,
    profilePending: saveProfile.isPending,
    passwordPending: savePassword.isPending,
  }
}
