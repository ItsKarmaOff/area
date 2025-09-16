FROM python:3.12-slim

WORKDIR /app

COPY ./dist/ ./

EXPOSE 8081
ENTRYPOINT ["python", "-m", "http.server", "8081"]
