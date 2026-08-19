import { create } from 'zustand'

type Admin = { id: string; email: string; name: string }

type AuthState = {
  admin: Admin | null
  setAdmin: (admin: Admin | null) => void
}

export const useAuth = create<AuthState>((set) => ({
  admin: null,
  setAdmin: (admin) => set({ admin }),
}))
