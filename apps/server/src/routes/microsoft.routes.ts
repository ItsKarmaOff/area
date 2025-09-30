import { Router } from "express";
import * as auth_mdw from "../middlewares/auth.middlewares";
import * as microsoft_ctrl from "../controllers/microsoft.controllers";

const r : Router = Router();

r.get("/:id/subscribe_to_outlook", auth_mdw.getUserFromCookies, microsoft_ctrl.subscribeToOutlook);

export default r;
