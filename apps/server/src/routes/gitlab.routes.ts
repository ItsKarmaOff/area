import { Router } from "express";
import * as gitlab_ctrl from "../controllers/gitlab.controllers";
import { getUserFromCookies } from "../middlewares/auth.middlewares";

const r: Router = Router();

r.post("/node", gitlab_ctrl.createGitlabNode);
r.put("/node/:nodeId", gitlab_ctrl.updateGitlabNode);
r.get("/node/:nodeId", gitlab_ctrl.getGitlabNode);
r.get("/node/:nodeId/commits", gitlab_ctrl.getGitlabCommits);
r.post("/webhook/:type", gitlab_ctrl.handleGitlabWebhook);
r.get("/repositories", getUserFromCookies, gitlab_ctrl.getGitlabRepositories);
r.post("/node/:nodeId/create-issue", gitlab_ctrl.createIssue);

export default r;
