FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

RUN mkdir -p /app/src /app/apk

COPY ./dist/ ./src/

EXPOSE 8081

ENTRYPOINT ["serve", "-s", "src", "-l", "8081", "-n"]
