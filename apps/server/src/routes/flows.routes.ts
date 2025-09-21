import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";

const r = Router();

r.get("/", ctrl.flowsByUserToken);
r.get("/:id", ctrl.flowsById);
r.post("/", ctrl.createFlow);

const flowR: Router = r;

export default flowR;
