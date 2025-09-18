FROM node:22.19-slim

WORKDIR /app
COPY ./package.json ./

RUN npm i -g pnpm

# Copy only the production package.json generated into dist (created by postbuild script)
# This package.json excludes workspace:* and @repo/* dependencies so pnpm won't try to resolve the monorepo
COPY ./dist/package.json ./package.json
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod

# Create a separate directory for the source code (will be mounted as volume in dev)
RUN mkdir -p /app/src
COPY ./dist/ ./src/

EXPOSE 8080
WORKDIR /app/src
ENTRYPOINT ["node", "index.cjs"]
