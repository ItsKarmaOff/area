import { Router } from "express";
import * as auth_mdw from "../middlewares/auth.middlewares";
import * as slack_ctrl from "../controllers/slack.controllers";

const r: Router = Router();

r.get(
  "/:id/subscribe",
  auth_mdw.getUserFromCookies,
  slack_ctrl.subscribe
);

// unsubscribe
r.delete(
  "/:id/unsubscribe",
  auth_mdw.getUserFromCookies,
  slack_ctrl.unsubscribe
);

r.post("/webhook", slack_ctrl.handleWebhook);

r.get("/node/:id", auth_mdw.getUserFromCookies, slack_ctrl.getSlackNode);

r.get("/channels", auth_mdw.getUserFromCookies, slack_ctrl.getRemoteChannels);

r.put(
  "/node/:id",
  auth_mdw.getUserFromCookies,
  slack_ctrl.updateSlackNode
);

r.post("/webhook", slack_ctrl.handleWebhook);

export default r;
