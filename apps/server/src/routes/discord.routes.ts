import { Router } from "express";
import * as discord_ctrl from "../controllers/discord.controllers";
import * as auth_mdw from "../middlewares/auth.middlewares";

const r: Router = Router();

r.get(
  "/:id/subscribe",
  auth_mdw.getUserFromCookies,
  discord_ctrl.subscribeToDiscordEvents
);

r.post("/webhook", discord_ctrl.handleDiscordWebhook);

r.post(
  "/send-message",
  auth_mdw.getUserFromCookies,
  discord_ctrl.sendMessage
);

r.get(
  "/channels",
  auth_mdw.getUserFromCookies,
  discord_ctrl.getChannels
);

r.get(
  "/node/:id",
  auth_mdw.getUserFromCookies,
  discord_ctrl.getNodeDiscord
);

r.put(
  "/node/:id",
  auth_mdw.getUserFromCookies,
  discord_ctrl.updateNodeDiscord
);

export default r;
