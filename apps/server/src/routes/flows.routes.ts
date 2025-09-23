import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";
import * as mdw from "../middlewares/auth.middlewares";

const r = Router();

r.get("/", mdw.getUserFromCookies, ctrl.flowsByUser);
r.get("/:id", mdw.getUserFromCookies, ctrl.flowsById);

r.post("/", mdw.getUserFromCookies, ctrl.createFlow);
r.post("/:id", mdw.getUserFromCookies, ctrl.createNewNode);
r.post("/:id/activate", mdw.getUserFromCookies, ctrl.activateWorkflow);

r.put("/:id/edges/:edgeId", mdw.getUserFromCookies, ctrl.updateFlowEdgeUpsert);
r.put("/:id/edge/:edgeId/delete", mdw.getUserFromCookies, ctrl.deleteFlowEdge);
r.put("/:id/position", mdw.getUserFromCookies, ctrl.updateFlowPosition);
r.put("/:id/node/:nodeId", mdw.getUserFromCookies, ctrl.deleteNode);

r.delete("/:id", mdw.getUserFromCookies, ctrl.deleteFlow);

const flowR: Router = r;

export default flowR;
