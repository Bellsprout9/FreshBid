import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface LoginResponse {
  accessToken: string
  role: string
  username: string
  nickname: string
  profileImage: string | null
}
interface UserState {
  accessToken: string | null
  role: string | null
  username: string | null
  nickname: string | null
  profileImage: string | null
  isLoggedIn: boolean
  login: (response: LoginResponse) => void
  logout: () => void
}

export const useUserStore = create<UserState>()(
  persist<UserState>(
    (set) => ({
      accessToken: null,
      role: null,
      username: null,
      nickname: null,
      profileImage: null,
      isLoggedIn: false,
      login: (res) => {
        set({
          accessToken: res.accessToken,
          role: res.role,
          username: res.username,
          nickname: res.nickname,
          profileImage: res.profileImage,
          isLoggedIn: true,
        })
      },
      updateUser: (name: string) => {
        set({
          username: name,
        })
      },
      logout: () => {
        set({
          accessToken: null,
          role: null,
          username: null,
          nickname: null,
          profileImage: null,
          isLoggedIn: false,
        })
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        role: state.role,
        username: state.username,
        nickname: state.nickname,
        profileImage: state.profileImage,
        isLoggedIn: state.isLoggedIn,
      } as Partial<UserState>),
    }
  )
)
