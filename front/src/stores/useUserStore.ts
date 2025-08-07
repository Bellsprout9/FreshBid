import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserState {
  accessToken: string | null
  username: string | null
  isLoggedIn: boolean
  login: (token: string) => void
  updateuser: (id: string) => void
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
      updateuser: (id) => {
        set({
          username: id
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
        username: state.username,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
)
