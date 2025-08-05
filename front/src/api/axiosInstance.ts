import axios from "axios";

// 🔐 테스트용 JWT 토큰 (고정값)
const testToken = "eyJhbGciOiJSUzI1NiJ9.eyJ1c2VybmFtZSI6InRlc3QxMjM0Iiwic3ViIjoidGVzdDEyMzQiLCJpYXQiOjE3NTQzNjg3NzUsImV4cCI6MTc1NDM2OTY3NSwianRpIjoiZjE1NTIwOGEtYzMzYS00NDczLWIyOTEtMmUyNTEyMjI0ZjUzIn0.T62FjmF4cW1GtcGaibpJ-koLBJD3vBkIbvwq3DTv83oA6vyuSYeDwtFZysXXhVdjyV9dT4ykS0QJ39xDLMabczNE7gJKemCfS1p5HN2fcRG9NwZGsrXSjKanJ4aLgu8rwjMOdiYxodYRzj5_CXPTj0U6jYazOpQIDTkacDM89LGBKcfL6ZUKm_eLUPd5PD9Bv2azoL8GvjlcZPlUElX8lA3h5VcDYZ0XsFg6ZgayUh8W6EJEwOd6B8QfK-MRtFcZlQtdNy_BrBx5X23ymZwBVq0pgK4_isXc7ANMl-6dytwerCCs75s3HQLe5Nyx5ALvMo3PrTE8kIpSdHFFdhFKFg "

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "localhost:8080";
const protocol = window.location.protocol === "https:" ? "https:" : "http:";
const axiosInstance = axios.create({
	baseURL: `${protocol}//${SERVER_URL}/api`,
	headers: {
		"Content-Type": "application/json",
		Authorization: `Bearer ${testToken}`,
		allowAbsoluteUrls: false,
	},
});

export default axiosInstance;
