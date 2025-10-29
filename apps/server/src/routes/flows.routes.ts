import { Router } from "express";
import * as ctrl from "../controllers/flows.controllers";
import * as errorCtrl from "../controllers/flowErrors.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r = Router();

r.get("/", mdw.getUserFromCookies, withAuth(ctrl.flowsByUser));
r.get("/:id", mdw.getUserFromCookies, withAuth(ctrl.flowsById));

r.post("/", mdw.getUserFromCookies, withAuth(ctrl.createFlow));
r.post("/:id", mdw.getUserFromCookies, withAuth(ctrl.createNewNode));

r.put("/:id/toggle", mdw.getUserFromCookies, withAuth(ctrl.toggleFlowActive));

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
r.delete(
  "/:id/node/:nodeId",
  mdw.getUserFromCookies,
  withAuth(ctrl.deleteNode)
);

r.delete("/:id", mdw.getUserFromCookies, withAuth(ctrl.deleteFlow));

// Error management routes
r.get(
  "/:flowId/errors",
  mdw.getUserFromCookies,
  withAuth(errorCtrl.getFlowErrors)
);
r.delete(
  "/:flowId/nodes/:nodeId/errors",
  mdw.getUserFromCookies,
  withAuth(errorCtrl.clearNodeErrors)
);

const flowR: Router = r;

export default flowR;
