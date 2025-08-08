import axios from "axios";
import { useUserStore } from "../stores/useUserStore";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "localhost:8080";
const protocol = window.location.protocol === "https:" ? "https:" : "http:";

// ✅ 모든 요청에 쿠키 포함
axios.defaults.withCredentials = true;

const axiosInstance = axios.create({
  baseURL: `${protocol}//${SERVER_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// 요청 인터셉터로 accessToken 주입s
axiosInstance.interceptors.request.use(
  (config) => {
    // 스토어에서 토큰 가져오기
    const token = useUserStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터: 새 accessToken 받으면 저장
axiosInstance.interceptors.response.use(
  (response) => {
    const newAccessToken = response.headers["authorization"] || response.headers["Authorization"];
    if (newAccessToken && newAccessToken.startsWith("Bearer ")) {
      const token = newAccessToken.substring(7);
      // 스토어에 새 토큰 저장
      useUserStore.getState().login(token);
    }
    return response;
  },
  (error) => {
    //RefreshToken마저 만료되었을 때 -> 자동 로그아웃 처리
    if(error.status === 403) {
      alert("로그인 세션 만료. 다시 로그인해주세요");
      useUserStore.getState().logout();
      Promise.reject(error)
    }
  }
);
export default axiosInstance;
