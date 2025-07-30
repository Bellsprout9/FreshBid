# --- 1. 빌드(Build) 스테이지 ---
# Node.js 이미지를 사용하여 프로젝트 빌드
FROM node:18-alpine as builder

WORKDIR /app

# package.json 파일 복사 및 의존성 설치
COPY package.json .
COPY package-lock.json .
RUN npm install

# 소스코드 전체 복사
COPY . .

# 프로덕션용으로 빌드
RUN npm run build

# --- 2. 서비스(Serve) 스테이지 ---
# Nginx 이미지를 기반으로 새로운 스테이지 시작
FROM nginx:1.25-alpine

# 빌드 스테이지에서 생성된 결과물(정적 파일)을 Nginx의 기본 경로로 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx 포트 노출
EXPOSE 10080

# 컨테이너 시작 시 Nginx 실행
CMD ["nginx", "-g", "daemon off;"]
