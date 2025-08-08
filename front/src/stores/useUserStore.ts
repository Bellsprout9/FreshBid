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
<<<<<<< HEAD
  username: string | null
  login: (token: string) => void
  updateUser: (name: string) => void
=======
  login: (response: LoginResponse) => void
>>>>>>> dd1feda1a1bc9c6007321eb464fd6f69d6959f8b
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
<<<<<<< HEAD
      username: null,
      login: (token) => {
=======
      login: (res) => {
>>>>>>> dd1feda1a1bc9c6007321eb464fd6f69d6959f8b
        set({
          accessToken: res.accessToken,
          role: res.role,
          username: res.username,
          nickname: res.nickname,
          profileImage: res.profileImage,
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
<<<<<<< HEAD
          username: null,
=======
          role: null,
          username: null,
          nickname: null,
          profileImage: null,
>>>>>>> dd1feda1a1bc9c6007321eb464fd6f69d6959f8b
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
<<<<<<< HEAD
        username: state.username,
      }),
=======
      } as Partial<UserState>),
>>>>>>> dd1feda1a1bc9c6007321eb464fd6f69d6959f8b
    }
  )
)
