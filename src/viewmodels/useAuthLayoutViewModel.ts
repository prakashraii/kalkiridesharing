import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import { useAuth } from '../store/auth'

export function useAuthLayoutViewModel() {
  const navigate = useNavigate()
  const { admin, setAdmin } = useAuth()

  const loadSession = useCallback(async () => {
    const { data } = await api.get('/auth/me')
    setAdmin(data)
  }, [setAdmin])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
      toastSuccess('Signed out')
    } catch (err) {
      toastError(err, 'Could not sign out')
    } finally {
      setAdmin(null)
      navigate('/login')
    }
  }, [navigate, setAdmin])

  return { admin, loadSession, logout }
}
