import { type FormEvent } from 'react'
import { useLoginViewModel } from '../viewmodels/useLoginViewModel'

export function LoginPage() {
  const vm = useLoginViewModel()

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void vm.submit()
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[420px] flex-col justify-between bg-sidebar p-10 text-white md:flex">
        <div>
          <img src="/logo.svg" alt="Kalki Sena" className="h-16 w-auto object-contain" />
          <p className="mt-2 text-white/70">Ride sharing, rentals, and food delivery admin console.</p>
        </div>
        <p className="text-xs text-white/40">Kalki Care Ride Sharing Dashboard</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-page p-6">
        <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use the seeded admin account to continue.</p>
          <label className="mt-6 block text-sm font-medium">Email</label>
          <input
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3"
            value={vm.email}
            onChange={(e) => vm.setEmail(e.target.value)}
          />
          <label className="mt-4 block text-sm font-medium">Password</label>
          <input
            type="password"
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3"
            value={vm.password}
            onChange={(e) => vm.setPassword(e.target.value)}
          />
          {vm.error && <p className="mt-3 text-sm text-rose-600">{vm.error}</p>}
          <button disabled={vm.loading} className="mt-6 h-10 w-full rounded-lg bg-sidebar font-medium text-white disabled:opacity-60">
            {vm.loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
