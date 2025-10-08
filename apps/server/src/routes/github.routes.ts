import { Router } from "express";
import * as github_ctrl from "../controllers/github.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r: Router = Router();

r.get("/events", github_ctrl.getGithubEvents);
r.post("/node", github_ctrl.createGithubNode);
r.put("/node/:nodeId", github_ctrl.updateGithubNode);
r.get("/node/:nodeId", github_ctrl.getGithubNode);

r.post("/forks", mdw.getUserFromCookies, withAuth(github_ctrl.createFork));

export default r;
