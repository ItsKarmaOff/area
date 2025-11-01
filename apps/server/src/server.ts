import app from "./index";
import mongoose from "mongoose";
import { setupDiscordBot } from "./services/discord.services";
import { startGithubPolling } from "./services/github.services";
import { startCronPolling } from "./services/cron.services";
import { startGooglePolling } from "./services/google.services";
import { startSpotifyPolling } from "./services/spotify.services";
import { refreshTokenLoop } from "./services/areaServices.services";

export const initServer = async () => {
  await mongoose.connect(process.env.MONGO_URI ?? "");

  try {
    await setupDiscordBot();
    console.log("Discord bot initialized");
  } catch (error) {
    console.error("Failed to initialize Discord bot:", error);
  }

  try {
    startGithubPolling();
    console.log("GitHub polling service started");
  } catch (error) {
    console.error("Failed to start GitHub polling:", error);
  }

  try {
    startCronPolling();
    console.log("Cron polling service started");
  } catch (error) {
    console.error("Failed to start Cron polling:", error);
  }

  try {
    startGooglePolling();
    console.log("Google polling service started");
  } catch (error) {
    console.error("Failed to start Google polling:", error);
  }

  try {
    startSpotifyPolling();
    console.log("Spotify polling service started");
  } catch (error) {
    console.error("Failed to start Spotify polling:", error);
  }

  try {
    refreshTokenLoop();
    console.log("Token refresh loop started");
  } catch (error) {
    console.error("Failed to start token refresh loop:", error);
  }
};

// Windows compatibility (C:\Users\X\AREA\G-DEV-500-NCE-5-1-area-1\apps\server\src\server.ts /C:/Users/X/AREA/G-DEV-500-NCE-5-1-area-1/apps/server/src/server.ts) to fix
let path = process.argv[1].replace(/\\/g, "/");
if (path.charAt(0) !== "/") path = "/" + path;

if (
  process.argv[1] === new URL(import.meta.url).pathname ||
  path === new URL(import.meta.url).pathname
) {
  (async () => {
    await initServer();
    app.listen(process.env.SERVER_PORT, () =>
      console.log(
        `Server running on http://localhost:${process.env.SERVER_PORT}`
      )
    );
  })();
}
