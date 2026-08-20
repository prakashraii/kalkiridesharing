import { type FormEvent } from 'react'
import { FormActions, FormField, TextInput } from '../components/ui/FormField'
import { useSettingsViewModel } from '../viewmodels/useSettingsViewModel'

export function SettingsPage() {
  const vm = useSettingsViewModel()

  function onProfileSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submitProfile()
  }

  function onPasswordSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submitPassword()
  }

  if (vm.isLoading) {
    return <p className="text-slate-500">Loading settings…</p>
  }
  if (vm.isError || !vm.admin) {
    return <p className="text-rose-600">Could not load settings.</p>
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Settings &gt; Profile</p>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Profile</h2>
        <p className="mt-1 text-sm text-slate-500">Update the name and email used to sign in.</p>
        <form className="mt-5 max-w-xl space-y-3" onSubmit={onProfileSubmit}>
          <FormField label="Full name" required error={vm.profileErrors.name} hint={`ID: ${vm.admin.id}`}>
            <TextInput
              error={vm.profileErrors.name}
              value={vm.profile.name}
              onChange={(e) => vm.setProfile({ ...vm.profile, name: e.target.value })}
            />
          </FormField>
          <FormField label="Email" required error={vm.profileErrors.email} hint="Used to sign in">
            <TextInput
              type="email"
              error={vm.profileErrors.email}
              value={vm.profile.email}
              onChange={(e) => vm.setProfile({ ...vm.profile, email: e.target.value })}
            />
          </FormField>
          <FormActions onCancel={vm.resetProfile} pending={vm.profilePending} />
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Password</h2>
        <p className="mt-1 text-sm text-slate-500">Choose a new password of at least 6 characters.</p>
        <form className="mt-5 max-w-xl space-y-3" onSubmit={onPasswordSubmit}>
          <FormField label="Current password" required error={vm.passwordErrors.currentPassword}>
            <TextInput
              type="password"
              autoComplete="current-password"
              error={vm.passwordErrors.currentPassword}
              value={vm.password.currentPassword}
              onChange={(e) => vm.setPassword({ ...vm.password, currentPassword: e.target.value })}
            />
          </FormField>
          <FormField label="New password" required error={vm.passwordErrors.newPassword}>
            <TextInput
              type="password"
              autoComplete="new-password"
              error={vm.passwordErrors.newPassword}
              value={vm.password.newPassword}
              onChange={(e) => vm.setPassword({ ...vm.password, newPassword: e.target.value })}
            />
          </FormField>
          <FormField label="Confirm password" required error={vm.passwordErrors.confirmPassword}>
            <TextInput
              type="password"
              autoComplete="new-password"
              error={vm.passwordErrors.confirmPassword}
              value={vm.password.confirmPassword}
              onChange={(e) => vm.setPassword({ ...vm.password, confirmPassword: e.target.value })}
            />
          </FormField>
          <FormActions onCancel={vm.resetPassword} pending={vm.passwordPending} />
        </form>
      </section>
    </div>
  )
}
