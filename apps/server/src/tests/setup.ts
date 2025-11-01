import { beforeAll, afterAll } from "vitest";
import { initServer } from "../server";
import { stopDiscordBot } from "../services/discord.services";
import { stopGithubPolling } from "../services/github.services";
import { stopCronPolling } from "../services/cron.services";
import { stopSpotifyPolling } from "../services/spotify.services";
import { stopRefreshTokenLoop } from "../services/areaServices.services";

beforeAll(async () => {
  console.log("Global setup: starting server...");
  await initServer();
}, 30000);

afterAll(async () => {
  console.log("Global clean...");
  await stopDiscordBot();
  stopGithubPolling();
  stopCronPolling();
  stopSpotifyPolling();
  stopRefreshTokenLoop();
  console.log("✅ All tests done.");
}, 30000);
