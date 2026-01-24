# ---------- BUILD ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install

COPY . .
RUN pnpm build


# ---------- RUN ----------
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install --prod

COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./
COPY --from=build /app/tailwind.config.ts ./
COPY --from=build /app/postcss.config.mjs ./
COPY --from=build /app/src/app/globals.css ./src/app/

EXPOSE 3000

CMD ["pnpm", "start"]
