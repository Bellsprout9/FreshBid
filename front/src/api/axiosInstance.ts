import axios from "axios";

// 🔐 테스트용 JWT 토큰 (고정값)
const testToken =
	"eyJhbGciOiJSUzI1NiJ9.eyJuYW1lIjoic3RyaW5nIiwiaWQiOjE1MDAxLCJ1c2VybmFtZSI6InRlc3QxMjM0Iiwic3ViIjoidGVzdDEyMzQiLCJpYXQiOjE3NTM5MzI5MDYsImV4cCI6MTc1NDAxOTMwNiwianRpIjoiZGFkMDQ1ZTMtNGZiZS00ZWI1LWE3YmMtMDI2ZWY5ZTI5OTRhIn0.GVs1K22WYWZiDmuijjGYHqBWFZo3mt0GBwe4GS49gXjABI1R41TegpkTRY7jK6XFJJPjfgFbRpA5jleQe3HMq5QfQyFCkZYhUqpYzs0LRJJpJG0H5V90MEizajmVU6Qom9DgKXzWdDj6GQzAWVmwdC-qRzfJ39Dd8fweiSHAkLeXCoQPerdIlBCLCA_ah2V0tP8YqJwkPRuQsuUz5sK0SexIIyEQL6hoRINOQ7MJRfGSX1LFZ7QBgpYik-Hux60DMp3_NqJnowdiX5_v5hTuguflRwutcBiHvmWblWW9Sx7RDC7lFQzFeI0BqxVMdMCF7a8frS2oPbaJMZJEgxSHDA";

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
