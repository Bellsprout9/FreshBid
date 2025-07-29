# --- 1. 빌드(Build) 스테이지 ---
FROM node:18-alpine as builder
WORKDIR /app
COPY package.json .
COPY package-lock.json .
RUN npm install
COPY . .
RUN npm run build

# --- 2. 최종 스테이지 (결과물만 남김) ---
# 이 스테이지는 docker-compose.yml에서 직접 사용되진 않지만,
# 빌드 결과물을 명확히 분리하는 역할을 합니다.
FROM scratch
COPY --from=builder /app/dist /dist
