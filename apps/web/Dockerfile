FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

# Create a separate directory for the source code (will be mounted as volume in dev)
RUN mkdir -p /app/src
COPY ./dist/ ./src/

EXPOSE 8081
WORKDIR /app/src
ENTRYPOINT ["serve", "-s", ".", "-l", "8081"]
