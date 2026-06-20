import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email: string, _password: string) => {
        set({ isLoading: true })
        await new Promise((r) => setTimeout(r, 800))
        const mockUser: User = {
          id: 'usr_001',
          name: 'Admin User',
          email,
          role: 'HR_ADMIN',
          avatar: null,
          orgId: 'org_001',
          permissions: ['employee.*', 'attendance.*', 'payroll.*', 'reports.view'],
        }
        set({ user: mockUser, token: 'mock_jwt_token_hrms_2025', isLoading: false })
      },

      logout: () => {
        set({ user: null, token: null })
      },

      setUser: (user: User) => set({ user }),
    }),
    {
      name: 'hrms_auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
)
