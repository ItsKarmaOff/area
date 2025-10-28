import { Router } from "express";
import * as auth_mdw from "../middlewares/auth.middlewares";
import * as microsoft_ctrl from "../controllers/slack.controllers";

const r: Router = Router();

r.get(
  "/:id/subscribe",
  auth_mdw.getUserFromCookies,
  microsoft_ctrl.subscribe
);

// unsubscribe
r.delete(
  "/:id/unsubscribe",
  auth_mdw.getUserFromCookies,
  microsoft_ctrl.unsubscribe
);

r.post("/webhook/outlook", microsoft_ctrl.handleWebhook);

export default r;
