FROM oven/bun:1.4.0 AS builder

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile

RUN bun run --filter @karsacv/web build

FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000

COPY --from=builder /app/apps/web/.output ./.output

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]