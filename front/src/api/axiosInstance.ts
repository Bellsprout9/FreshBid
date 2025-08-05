import axios from "axios";

// 🔐 테스트용 JWT 토큰 (고정값)
const testToken = "eyJhbGciOiJSUzI1NiJ9.eyJuYW1lIjoiZGtkZiIsImlkIjoxNTAwMSwidXNlcm5hbWUiOiJ0ZXN0MTIzNCIsInN1YiI6InRlc3QxMjM0IiwiaWF0IjoxNzU0MjY2ODQ5LCJleHAiOjE3NTQzNTMyNDksImp0aSI6IjEyMDAyMjdiLTZiNDktNDQ0NS05NGM1LTQyMDA5NmQzOTRiMSJ9.OwWsOtwKeg90t0yLZnBnPpRUVR6ETkgzmbsAaXfalMcBVpt0r1PUwREp-tQI2yrDK1GgmQXMDsqCThl9bsQyx4Goso52YOqe2QMp58WKnt2lqaEugW1j4UiTTVdGWUsxxsQ0aGF5zwyEiy07qFvNItC6xdEGT-rKWArJtdvBKcnkY_-kr_7ECV2DfP0z21mV6MBjp0PSHXyj1fWkl3N1ee7UhEdmDJINT0iaTMpo_yN0FLVKSj8cFtidanm5cTOlAYK4J1UAZv0D0JtkDeL45JOtL1cCHEZaPb3aBgqQGeWx1Hatd5PuSaiay3IagfWAJi50MmcJt9R9GTesQ7hR2g"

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
