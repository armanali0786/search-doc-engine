FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/dsa/package.json packages/dsa/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build --workspace @doc-engine/dsa \
  && npm run build --workspace @doc-engine/shared \
  && npm run build --workspace @doc-engine/api

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/dsa/dist ./packages/dsa/dist
COPY --from=build /app/packages/dsa/package.json ./packages/dsa/package.json
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/migrations ./apps/api/migrations

EXPOSE 4000
CMD ["node", "apps/api/dist/server.js"]
