export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production" | "test";
      PORT: string;
      MONGO_URI: string;
      JWT_SECRET: string;
      WEB_URL: string;
      VITE_LINKEDIN_CLIENT_ID: string;
      VITE_LINKEDIN_CLIENT_SECRET: string;
      VITE_MICROSOFT_CLIENT_ID: string;
      VITE_MICROSOFT_TENANT_ID: string;
      VITE_MICROSOFT_CLIENT_SECRET_VALUE: string;
      VITE_MICROSOFT_CLIENT_SECRET_ID: string;
      VITE_GOOGLE_CLIENT_ID: string;
      VITE_GOOGLE_SERVER_SECRET: string;
      VITE_GITHUB_CLIENT_ID: string;
      VITE_GITHUB_CLIENT_SECRET: string;
      VITE_X_CLIENT_ID: string;
      VITE_X_CLIENT_SECRET: string;
    }
  }
}
