import { Router } from "express";
import * as auth_mdw from "../middlewares/auth.middlewares";
import * as microsoft_ctrl from "../controllers/microsoft.controllers";

const r: Router = Router();

r.get(
  "/:id/subscribe_to_outlook",
  auth_mdw.getUserFromCookies,
  microsoft_ctrl.subscribeToOutlook
);

// unsubscribe
r.delete(
  "/:id/unsubscribe_from_outlook",
  auth_mdw.getUserFromCookies,
  microsoft_ctrl.unsubscribeFromOutlook
);

r.post("/webhook/outlook", microsoft_ctrl.handleOutlookWebhook);

export default r;
