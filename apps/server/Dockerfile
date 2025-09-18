FROM node:22.19-slim

WORKDIR /app
COPY ./apps/server/package.json ./

RUN npm i -g pnpm

# Copy the @repo/types package
RUN mkdir -p ./node_modules/@repo/types
COPY ./packages/types/dist ./node_modules/@repo/types/dist
COPY ./packages/types/package.json ./node_modules/@repo/types/package.json

# Copy only the production package.json generated into dist (created by postbuild script)
COPY ./apps/server/dist/package.json ./package.json
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod

# Create a separate directory for the source code (will be mounted as volume in dev)
RUN mkdir -p /app/src
COPY ./apps/server/dist/ ./src/

EXPOSE 8080
WORKDIR /app/src
ENTRYPOINT ["node", "index.cjs"]
