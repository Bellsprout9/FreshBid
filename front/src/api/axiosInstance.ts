import axios from "axios"

// 🔐 테스트용 JWT 토큰 (고정값)
const testToken = "eyJhbGciOiJSUzI1NiJ9.eyJuYW1lIjoi7Iq57KO8IiwiaWQiOjE1MDAxLCJ1c2VybmFtZSI6InRlc3QxMjM0Iiwic3ViIjoidGVzdDEyMzQiLCJpYXQiOjE3NTQwMjE2NTksImV4cCI6MTc1NDEwODA1OSwianRpIjoiZmM5ZTQ0ZTQtZTU5Mi00MjMzLWFiM2MtYmQ1ZWVjODdmMTEzIn0.U2ClluPUzcS1jm63GX3IujWskVERFunxykZH-yhYjofeGqKbQuB7fV-ymeU6Mtd--1axUWhmrYbwFjshVR5013wVyL8sh285nhdu7ZaomtjNVa6g6xN2-EnqN70QEwgiCcA-uKh7tQFbp3jtp7QJp4nug2SmRrCqghSVofnS47yuPX3liUj7Y-IpBTmk4Lr1Vcf1bd8tDVQHAc24xwJIrrFwsoZvko04clNteYcAFLuHN57i9puEmiL-6LGTM3qALXQi9JRBzKDMVqSrIh6nl9u3G2_j5BUgpYDLr5XIkrE2A7tqA0VHssYKkiBVKQVtN2PXTuHyRuxH61IADK5yYA "

const axiosInstance = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${testToken}`
  }
})

export default axiosInstance
