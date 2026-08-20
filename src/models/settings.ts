import { compactErrors, optionalEmail, required, type FieldErrors } from './options'

export type AdminProfile = {
  id: string
  email: string
  name: string
}

export type ProfileForm = {
  name: string
  email: string
}

export type PasswordForm = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function emptyPasswordForm(): PasswordForm {
  return { currentPassword: '', newPassword: '', confirmPassword: '' }
}

export function toProfileForm(admin: AdminProfile): ProfileForm {
  return { name: admin.name, email: admin.email }
}

export function toProfilePayload(form: ProfileForm) {
  return { name: form.name.trim(), email: form.email.trim() }
}

export function toPasswordPayload(form: PasswordForm) {
  return { currentPassword: form.currentPassword, newPassword: form.newPassword }
}

export function validateProfileForm(form: ProfileForm): FieldErrors {
  return compactErrors({
    name: required(form.name, 'Name'),
    email: required(form.email, 'Email') ?? optionalEmail(form.email),
  })
}

export function validatePasswordForm(form: PasswordForm): FieldErrors {
  const currentPassword = required(form.currentPassword, 'Current password')
  const newPassword = required(form.newPassword, 'New password')
    ?? (form.newPassword.length < 6 ? 'Password must be at least 6 characters' : undefined)
  const confirmPassword = required(form.confirmPassword, 'Confirm password')
    ?? (form.newPassword !== form.confirmPassword ? 'Passwords do not match' : undefined)
  return compactErrors({ currentPassword, newPassword, confirmPassword })
}
