import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import { useAuth } from '../store/auth'

export function useLoginViewModel() {
  const navigate = useNavigate()
  const setAdmin = useAuth((s) => s.setAdmin)
  const [email, setEmail] = useState('admin@kalki.local')
  const [password, setPassword] = useState('KalkiAdmin@123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      setAdmin(data.admin)
      toastSuccess(`Welcome back, ${data.admin?.name ?? 'admin'}`)
      navigate('/')
    } catch (err) {
      const message = 'Invalid credentials'
      setError(message)
      toastError(err, message)
    } finally {
      setLoading(false)
    }
  }

  return { email, password, error, loading, setEmail, setPassword, submit }
}
