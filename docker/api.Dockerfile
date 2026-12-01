FROM oven/bun:1.4.0

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["bun", "run", "--filter", "@karsacv/api", "start"]