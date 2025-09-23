import { Router } from "express";
import * as ctrl from "../controllers/triggers.controllers";
import * as mdw from "../middlewares/auth.middlewares";

const r = Router();

r.put("/cron/:id", mdw.authMiddleware, ctrl.updateNodeCronValue);

const triggerR: Router = r;

export default triggerR;
