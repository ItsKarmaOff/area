import { Router } from "express";
import * as github_ctrl from "../controllers/github.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r: Router = Router();

r.put("/newPush/node/:nodeId", github_ctrl.updateGithubPushNode);
r.get("/newPush/node/:nodeId", github_ctrl.getGithubPushNode);

r.put("/fork/node/:nodeId", github_ctrl.updateGithubForkNode);
r.get("/fork/node/:nodeId", github_ctrl.getGithubForkNode);

r.post("/forks", mdw.getUserFromCookies, withAuth(github_ctrl.createFork));

export default r;
