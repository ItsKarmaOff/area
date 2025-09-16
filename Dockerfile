FROM debian:stable-slim

WORKDIR /app

RUN apt-get update

# https://github.com/nvm-sh/nvm?tab=readme-ov-file#installing-in-docker
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Create a script file sourced by both interactive and non-interactive bash shells
ENV BASH_ENV=/home/user/.bash_env
RUN touch "${BASH_ENV}"
RUN echo '. "${BASH_ENV}"' >> ~/.bashrc

# Download and install nvm
RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | PROFILE="${BASH_ENV}" bash
RUN nvm install 22.19.0
RUN nvm use 22.19.0

RUN npm install -g pnpm

COPY . ./

RUN pnpm run build

