import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserState {
  accessToken: string | null
  isLoggedIn: boolean
  username: string | null
  login: (token: string) => void
  updateUser: (name: string) => void
  logout: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      accessToken: null,
      isLoggedIn: false,
      username: null,
      login: (token) => {
        set({
          accessToken: token,
          isLoggedIn: true,
        })
      },
      updateUser: (name) => {
        set({
          username: name,
        })
      },
      logout: () => {
        set({
          accessToken: null,
          username: null,
          isLoggedIn: false,
        })
      },
    }),
    {
      name: 'user-storage', // localStorage에 저장되는 키 이름
      partialize: (state) => ({
        accessToken: state.accessToken,
        isLoggedIn: state.isLoggedIn,
        username: state.username,
      }),
    }
  )
)
