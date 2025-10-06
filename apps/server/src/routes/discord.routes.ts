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

export default r;
