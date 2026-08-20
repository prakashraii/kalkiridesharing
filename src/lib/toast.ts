import axios from 'axios'
import { toast } from 'sonner'

export function toastSuccess(message: string) {
  toast.success(message)
}

export function toastInfo(message: string) {
  toast.message(message)
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) {
    const msg = error.response?.data?.message
    if (Array.isArray(msg)) return msg.join(', ')
    if (typeof msg === 'string' && msg.trim()) return msg
    if (error.message) return error.message
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function toastError(error: unknown, fallback = 'Something went wrong') {
  toast.error(getErrorMessage(error, fallback))
}
