import { Router } from "express";
import * as gitlab_ctrl from "../controllers/gitlab.controllers";

const r: Router = Router();

r.post("/node", gitlab_ctrl.createGitlabNode);
r.put("/node/:nodeId", gitlab_ctrl.updateGitlabNode);
r.get("/node/:nodeId", gitlab_ctrl.getGitlabNode);
r.get("/node/:nodeId/commits", gitlab_ctrl.getGitlabCommits);
r.post("/webhook", gitlab_ctrl.handleGitlabWebhook);

export default r;
