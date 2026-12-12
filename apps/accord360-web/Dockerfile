FROM node:24-slim AS build
WORKDIR /app
RUN npm install -g pnpm@10.33.0
COPY .npmrc package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/accord360-web/package.json apps/accord360-web/
COPY packages/catalog/package.json packages/catalog/
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true pnpm install --frozen-lockfile
COPY packages/catalog packages/catalog
COPY apps/accord360-web apps/accord360-web
COPY assets/Web assets/Web
COPY assets/Logos/*-horizontal.svg assets/Logos/*-symbol.svg assets/Logos/transparent-32.png assets/Logos/
COPY assets/Brand/social-preview.png assets/Brand/
RUN pnpm build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build /app/apps/accord360-web/.output ./
USER node
EXPOSE 3000
CMD ["node", "server/index.mjs"]
