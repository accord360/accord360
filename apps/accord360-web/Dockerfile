FROM node:24-slim AS build
WORKDIR /app
RUN npm install -g pnpm@10.33.0
COPY .npmrc package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/accord360-web/package.json apps/accord360-web/
COPY apps/accord360-web/vendor/accord360-ui-0.7.0.tgz apps/accord360-web/vendor/
COPY packages/catalog/package.json packages/catalog/
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true pnpm install --frozen-lockfile
COPY packages/catalog packages/catalog
COPY apps/accord360-web apps/accord360-web
COPY brand/accord360/Web brand/accord360/Web
COPY brand/accord360/Logos/*-horizontal.svg brand/accord360/Logos/*-symbol.svg brand/accord360/Logos/transparent-32.png brand/accord360/Logos/
COPY brand/accord360/Brand/social-preview.png brand/accord360/Brand/
COPY brand/accord360/subbrands/auth360/Logos/*-symbol.svg brand/accord360/subbrands/auth360/Logos/
COPY brand/accord360/subbrands/relay360/Logos/*-symbol.svg brand/accord360/subbrands/relay360/Logos/
COPY brand/accord360/subbrands/agent360/Logos/*-symbol.svg brand/accord360/subbrands/agent360/Logos/
RUN pnpm build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build /app/apps/accord360-web/.output ./
USER node
EXPOSE 3000
CMD ["node", "server/index.mjs"]
