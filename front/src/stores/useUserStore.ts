import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LoginResponse {
	accessToken: string;
	role: string;
	username: string;
	nickname: string;
	profileImage: string | null;
}
interface UserState {
	accessToken: string | null;
	role: string | null;
	username: string | null;
	nickname: string | null;
	profileImage: string | null;
	isLoggedIn: boolean;
	login: (response: LoginResponse) => void;
	logout: () => void;
	resetAccessToken: (token: string) => void;
	resetProfile: (profileImageUrl: string | null, nickname: string | null) => void;
}

export const useUserStore = create<UserState>()(
	persist(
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
				});
			},
			logout: () => {
				set({
					accessToken: null,
					role: null,
					username: null,
					nickname: null,
					profileImage: null,
					isLoggedIn: false,
				});
			},
			resetAccessToken: (token: string) => {
				set({
					accessToken: token,
				});
			},
			resetProfile: (profileImageUrl: string | null, nickname: string | null) => {
				set({
					profileImage: profileImageUrl,
					nickname: nickname
				});
			}
		}),
		{
			name: "user-storage",
			partialize: (state) =>
				({
					accessToken: state.accessToken ?? null,
					role: state.role,
					username: state.username,
					nickname: state.nickname,
					profileImage: state.profileImage,
					isLoggedIn: state.isLoggedIn,
				} as Partial<UserState>),
		}
	)
);
