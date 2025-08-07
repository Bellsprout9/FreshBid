import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserState {
  accessToken: string | null
  isLoggedIn: boolean
  login: (token: string) => void
  logout: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      accessToken: null,
      username: null,
      isLoggedIn: false,
      login: (token) => {
        set({
          accessToken: token,
          isLoggedIn: true,
        })
      },
      logout: () => {
        set({
          accessToken: null,

          isLoggedIn: false,
        })
      },
    }),
    {
      name: 'user-storage', // localStorage에 저장되는 키 이름
      partialize: (state) => ({
        accessToken: state.accessToken,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
)
