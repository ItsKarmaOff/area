import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";

const r = Router();

r.get("/", ctrl.listFlows);
r.get("/:id", ctrl.flowsById);
r.get("/:id/user", ctrl.flowsByUserId);
r.post("/", ctrl.createFlow);

const flowR: Router = r;

export default flowR;
