import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../store/auth'

export function LoginPage() {
  const navigate = useNavigate()
  const setAdmin = useAuth((s) => s.setAdmin)
  const [email, setEmail] = useState('admin@kalki.local')
  const [password, setPassword] = useState('KalkiAdmin@123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      setAdmin(data.admin)
      navigate('/')
    } catch {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[420px] flex-col justify-between bg-sidebar p-10 text-white md:flex">
        <div>
          <div className="flex size-14 items-center justify-center rounded-full bg-white text-2xl font-black text-rose-600">
            K
          </div>
          <h1 className="mt-8 text-3xl font-semibold">Kalki Sena</h1>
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="mt-4 block text-sm font-medium">Password</label>
          <input
            type="password"
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <button
            disabled={loading}
            className="mt-6 h-10 w-full rounded-lg bg-sidebar font-medium text-white disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
