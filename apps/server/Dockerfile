FROM node:22.19-slim

WORKDIR /app
COPY ./package.json ./

RUN npm i -g pnpm

# Copy only the production package.json generated into dist (created by postbuild script)
# This package.json excludes workspace:* and @repo/* dependencies so pnpm won't try to resolve the monorepo
COPY ./dist/package.json ./package.json
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod

COPY ./dist/ ./

EXPOSE 8080
ENTRYPOINT ["node", "index.js"]
