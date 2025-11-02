FROM node:22.19-slim

WORKDIR /app

RUN npm i -g pnpm

# Copy workspace configuration files
COPY ./pnpm-workspace.yaml ./
COPY ./package.json ./

# Copy all @repo packages (needed for workspace dependencies)
COPY ./packages/types ./packages/types
COPY ./packages/actions ./packages/actions
COPY ./packages/eslint-config ./packages/eslint-config
COPY ./packages/typescript-config ./packages/typescript-config

# Copy server package.json
COPY ./apps/server/package.json ./apps/server/package.json

# Install dependencies using workspace (this will properly link @repo/types and @repo/actions)
RUN pnpm install --filter @repo/types --filter @repo/actions --filter server

# Build @repo/types
RUN pnpm --filter @repo/types build

# Build @repo/actions
RUN pnpm --filter @repo/actions build

# Now copy the dist package.json and source
COPY ./apps/server/dist/ ./apps/server/dist/

# Set working directory to server dist
WORKDIR /app/apps/server/dist

EXPOSE 8080
ENTRYPOINT ["node", "server.js"]
