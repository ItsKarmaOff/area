import { Router } from "express";
import * as ctrl from "../controllers/triggers.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r = Router();

r.get("/cron/:id", mdw.getUserFromCookies, withAuth(ctrl.getNodeCron));

r.put(
	"/cron/:id",
	mdw.getUserFromCookies,
	withAuth(ctrl.updateNodeCronValue)
);

const triggerR: Router = r;

export default triggerR;
