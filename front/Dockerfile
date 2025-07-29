# --- 1. 프론트엔드 빌드 스테이지 ---
# node 이미지를 사용해 프론트엔드 소스코드를 빌드합니다.
FROM node:18-alpine as builder
WORKDIR /app

# 의존성 관련 파일을 먼저 복사하여 캐시를 활용합니다.
COPY package.json .
COPY package-lock.json .
RUN npm install

# 전체 소스코드를 복사하고 빌드를 실행합니다.
COPY . .
RUN npm run build

# --- 2. Nginx 실행 스테이지 ---
# 최종적으로 사용할 nginx 이미지를 가져옵니다.
FROM nginx:alpine

# 위 'builder' 스테이지에서 빌드된 결과물(/app/dist)을
# nginx의 기본 웹페이지 경로(/usr/share/nginx/html)로 복사합니다.
COPY --from=builder /app/dist /usr/share/nginx/html

# nginx.conf 파일은 docker-compose.yml에서 볼륨 마운트 방식으로 주입되므로,
# 이 Dockerfile에는 COPY 명령이 필요 없습니다.

# 80번 포트를 외부에 노출합니다.
EXPOSE 80

# 컨테이너가 시작될 때 nginx를 실행합니다.
CMD ["nginx", "-g", "daemon off;"]
