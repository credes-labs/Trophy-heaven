# syntax=docker/dockerfile:1.10
# Next.js 16 storefront image for Trophy Heaven (standalone output).
# Build from the monorepo root with the Medusa API already reachable: pages rendered at
# build time fetch the catalogue from NEXT_PUBLIC_MEDUSA_BACKEND_URL.
#   docker build -f apps/storefront/Dockerfile -t trophy-heaven-storefront --build-arg ... .
FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.33.3 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY packages/config/package.json packages/config/
COPY packages/observability/package.json packages/observability/
COPY packages/schemas/package.json packages/schemas/
COPY apps/storefront/package.json apps/storefront/
RUN pnpm install --frozen-lockfile --filter @trophy-heaven/storefront...

FROM base AS build
# NEXT_PUBLIC_* values are compiled into the browser bundle, so changing one needs a rebuild.
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=
ARG NEXT_PUBLIC_BASE_URL=http://localhost:3000
ARG NEXT_PUBLIC_CDN_BASE_URL=
ARG NEXT_PUBLIC_DEFAULT_REGION=in
ARG NEXT_PUBLIC_RAZORPAY_ENABLED=false
ARG NEXT_PUBLIC_RAZORPAY_KEY_ID=
ARG NEXT_PUBLIC_GA4_ID=
ARG NEXT_PUBLIC_MIXPANEL_TOKEN=
ARG NEXT_PUBLIC_FLAGS=
ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL \
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_CDN_BASE_URL=$NEXT_PUBLIC_CDN_BASE_URL \
    NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION \
    NEXT_PUBLIC_RAZORPAY_ENABLED=$NEXT_PUBLIC_RAZORPAY_ENABLED \
    NEXT_PUBLIC_RAZORPAY_KEY_ID=$NEXT_PUBLIC_RAZORPAY_KEY_ID \
    NEXT_PUBLIC_GA4_ID=$NEXT_PUBLIC_GA4_ID \
    NEXT_PUBLIC_MIXPANEL_TOKEN=$NEXT_PUBLIC_MIXPANEL_TOKEN \
    NEXT_PUBLIC_FLAGS=$NEXT_PUBLIC_FLAGS \
    NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app /app
COPY packages ./packages
COPY apps/storefront ./apps/storefront
COPY tsconfig.json ./
RUN pnpm --filter @trophy-heaven/schemas build
# A secret mount, so the server key never lands in an image layer.
RUN --mount=type=secret,id=storefront_server_key,env=STOREFRONT_SERVER_KEY \
    pnpm --filter @trophy-heaven/storefront exec next build

FROM node:24-bookworm-slim AS runtime
LABEL org.opencontainers.image.source=https://github.com/credes-labs/Trophy-heaven
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/storefront/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=build --chown=node:node /app/apps/storefront/public ./apps/storefront/public
WORKDIR /app/apps/storefront
# Created here so the image-cache volume mounted on it is writable by `node`.
RUN mkdir -p .next/cache/images && chown -R node:node .next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
