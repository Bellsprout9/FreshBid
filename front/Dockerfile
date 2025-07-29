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

COPY nginx-entrypoint.sh /
RUN chmod +x /nginx-entrypoint.sh

COPY nginx.conf /etc/nginx/nginx.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]

ENTRYPOINT ["/nginx-entrypoint.sh"]