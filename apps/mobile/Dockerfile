FROM ubuntu:24.04

ENV JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
ENV PATH=$PATH:$JAVA_HOME/bin

RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y \
    ca-certificates \
    curl \
    wget \
    unzip \
    gnupg \
    build-essential \
    openjdk-17-jdk \
    software-properties-common \
    git \
    python3 \
    python3-pip \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

RUN wget https://nodejs.org/dist/v20.19.4/node-v20.19.4-linux-x64.tar.xz \
    && tar -xJf node-v20.19.4-linux-x64.tar.xz -C /usr/local --strip-components=1 \
    && rm node-v20.19.4-linux-x64.tar.xz

RUN npm install -g npm@10.9.3 \
    && npm install -g yarn@1.22.22 pnpm@10.14.0 node-gyp@11.3.0 eas-cli

ENV BUN_INSTALL=/usr/local
RUN wget -qO- https://bun.sh/install | bash -s "bun-v1.2.20" \
    && ln -s /root/.bun/bin/bun /usr/local/bin/bun || true


RUN wget https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip \
    && mkdir -p /opt/android-sdk/cmdline-tools \
    && unzip commandlinetools-linux-9477386_latest.zip -d /opt/android-sdk/cmdline-tools \
    && mv /opt/android-sdk/cmdline-tools/cmdline-tools /opt/android-sdk/cmdline-tools/latest \
    && rm commandlinetools-linux-9477386_latest.zip

ENV ANDROID_HOME=/opt/android-sdk
ENV PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

RUN yes | sdkmanager --licenses \
    && sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0" "ndk;27.1.12297006"

ENV NDK_HOME=/opt/android-sdk/ndk/27.1.12297006
ENV PATH=$PATH:$NDK_HOME

RUN npm install -g @wix/maestro-cli@2.0.2 || true

RUN npm install -g @expo/ngrok@^4.1.0 || true

WORKDIR /app
COPY . /app

# Allow npm to run lifecycle scripts as root inside the container
ENV npm_config_unsafe_perm=true

RUN npm ci --no-audit --silent || npm install --no-audit --silent

# Ensure native prebuilt binaries are fetched or rebuilt (e.g. lightningcss)
RUN npm rebuild --update-binary || true

ENV EAS_NO_VCS=1
ENV EAS_PROJECT_ROOT=/app

RUN npm run prebuild

# Copy helper script that runs the build, moves the APK to /out and serves it
COPY run-and-serve.sh /usr/local/bin/run-and-serve.sh
RUN chmod +x /usr/local/bin/run-and-serve.sh

# Ensure output directory exists
RUN mkdir -p /out && chown -R root:root /out

EXPOSE 8082
ENTRYPOINT ["/usr/local/bin/run-and-serve.sh"]
