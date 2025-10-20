import { Router } from "express";
import * as google_ctrl from "../controllers/google.controllers";
import * as auth_mdw from "../middlewares/auth.middlewares";

const r: Router = Router();

r.post("/node", google_ctrl.createGoogleNode);
r.put(
  "/node/:nodeId",
  auth_mdw.getUserFromCookies,
  google_ctrl.updateGoogleNode
);
r.get("/node/:nodeId", auth_mdw.getUserFromCookies, google_ctrl.getGoogleNode);

export default r;
