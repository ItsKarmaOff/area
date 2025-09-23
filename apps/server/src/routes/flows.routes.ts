import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";
import * as mdw from "../middlewares/auth.middlewares";

const r = Router();

r.get("/", mdw.authMiddleware, ctrl.flowsByUser);
r.get("/:id", mdw.authMiddleware, ctrl.flowsById);

r.post("/", mdw.authMiddleware, ctrl.createFlow);
r.post("/:id", mdw.authMiddleware, ctrl.createNewNode);
r.post("/:id/activate", mdw.authMiddleware, ctrl.activateWorkflow);

r.put("/:id/edges/:edgeId", mdw.authMiddleware, ctrl.updateFlowEdgeUpsert);
r.put("/:id/edge/:edgeId/delete", mdw.authMiddleware, ctrl.deleteFlowEdge);
r.put("/:id/position", mdw.authMiddleware, ctrl.updateFlowPosition);
r.put("/:id/node/:nodeId", mdw.authMiddleware, ctrl.deleteNode);

r.delete("/:id", mdw.authMiddleware, ctrl.deleteFlow);

const flowR: Router = r;

export default flowR;
