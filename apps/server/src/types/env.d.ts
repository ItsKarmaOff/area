export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // Apps configuration
      NODE_ENV: "development" | "production" | "test";

      // Server
      MONGO_URI: string;
      JWT_SECRET: string;
      SERVER_URL: string;
      SERVER_PORT: string;
      SERVER_PUBLIC_URL: string;
      NGROK_AUTH_TOKEN: string;

      // Tests
      TESTS_ACCOUNT_PASSWORD: string;

      // Web
      VITE_OAUTH_CLIENTID: string;
      WEB_URL: string;
      VITE_SERVER_URL: string;
      VITE_SERVER_PORT: string;

      // Mobile
      EXPO_GOOGLE_CLIENT_ID: string;
      EXPO_GO: boolean;

      // Services configuration

      // Google
      VITE_GOOGLE_CLIENT_ID: string;
      VITE_GOOGLE_SERVER_SECRET: string;

      // Microsoft
      VITE_MICROSOFT_CLIENT_ID: string;
      VITE_MICROSOFT_TENANT_ID: string;
      VITE_MICROSOFT_CLIENT_SECRET_VALUE: string;
      VITE_MICROSOFT_CLIENT_SECRET_ID: string;

      // Linkedin
      VITE_LINKEDIN_CLIENT_ID: string;
      VITE_LINKEDIN_CLIENT_SECRET: string;

      // Discord
      VITE_DISCORD_CLIENT_ID: string;
      VITE_DISCORD_CLIENT_SECRET: string;
      DISCORD_BOT_TOKEN: string;

      // GitHub
      VITE_GITHUB_CLIENT_ID: string;
      VITE_GITHUB_CLIENT_SECRET: string;

      // GitLab
      VITE_GITLAB_CLIENT_ID: string;
      VITE_GITLAB_CLIENT_SECRET;

      // X
      VITE_X_CLIENT_ID: string;
      VITE_X_CLIENT_SECRET: string;

      // Spotify
      VITE_SPOTIFY_CLIENT_ID: string;
      VITE_SPOTIFY_CLIENT_SECRET: string;

      // Slack
      VITE_SLACK_CLIENT_ID: string;
      VITE_SLACK_CLIENT_SECRET: string;
    }
  }
}
