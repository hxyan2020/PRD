# Node 22. One process serves the built SPA and every /api route.
# Build: docker build -t price-alarm-monitoring xauusd-source-monitor
# Run with PORT, AWS_REGION, STATE_S3_BUCKET, PUBLIC_BASE_URL,
# INTERNAL_BASE_URL, LARK_VERIFICATION_TOKEN, CRON_SECRET, DESK_GATEWAY_TOKEN.
FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "--import", "tsx", "server/index.ts"]
