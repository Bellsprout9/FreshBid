import axios from "axios";
import { useUserStore } from "../stores/useUserStore";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "localhost:8080";
const protocol = window.location.protocol === "https:" ? "https:" : "http:";

const axiosInstance = axios.create({
  baseURL: `${protocol}//${SERVER_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// 요청 인터셉터로 accessToken 주입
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

export default axiosInstance;
