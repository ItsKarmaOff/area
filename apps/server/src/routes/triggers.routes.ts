import { Router } from "express";
import * as ctrl from "../controllers/triggers.controllers";
import * as mdw from "../middlewares/auth.middlewares";

const r = Router();

r.get("/cron/:id", mdw.getUserFromCookies, ctrl.getNodeCron);

r.put("/cron/:id", mdw.getUserFromCookies, ctrl.updateNodeCronValue);

const triggerR: Router = r;

export default triggerR;
