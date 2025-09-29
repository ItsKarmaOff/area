import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r = Router();

r.get("/", mdw.getUserFromCookies, withAuth(ctrl.flowsByUser));
r.get("/:id", mdw.getUserFromCookies, withAuth(ctrl.flowsById));

r.post("/", mdw.getUserFromCookies, withAuth(ctrl.createFlow));
r.post("/:id", mdw.getUserFromCookies, withAuth(ctrl.createNewNode));
r.post(
  "/:id/activate",
  mdw.getUserFromCookies,
  withAuth(ctrl.activateWorkflow)
);

r.put(
  "/:id/edges/:edgeId",
  mdw.getUserFromCookies,
  withAuth(ctrl.updateFlowEdgeUpsert)
);
r.put(
  "/:id/edge/:edgeId/delete",
  mdw.getUserFromCookies,
  withAuth(ctrl.deleteFlowEdge)
);
r.put(
  "/:id/position",
  mdw.getUserFromCookies,
  withAuth(ctrl.updateFlowPosition)
);
r.put("/:id/node/:nodeId", mdw.getUserFromCookies, withAuth(ctrl.deleteNode));

r.delete("/:id", mdw.getUserFromCookies, withAuth(ctrl.deleteFlow));

const flowR: Router = r;

export default flowR;
