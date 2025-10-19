import { Router } from "express";
import * as github_ctrl from "../controllers/github.controllers";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r: Router = Router();

r.put(
  "/newPush/node/:nodeId",
  mdw.getUserFromCookies,
  withAuth(github_ctrl.updateGithubPushNode)
);
r.get("/newPush/node/:nodeId", github_ctrl.getGithubPushNode);

r.put(
  "/fork/node/:nodeId",
  mdw.getUserFromCookies,
  withAuth(github_ctrl.updateGithubForkNode)
);
r.get("/fork/node/:nodeId", github_ctrl.getGithubForkNode);

r.put(
  "/createIssue/node/:nodeId",
  mdw.getUserFromCookies,
  withAuth(github_ctrl.updateGithubCreateIssueNode)
);
r.get("/createIssue/node/:nodeId", github_ctrl.getGithubCreateIssueNode);

r.put(
  "/runWorkflow/node/:nodeId",
  mdw.getUserFromCookies,
  withAuth(github_ctrl.updateGithubRunWorkflowNode)
);
r.get("/runWorkflow/node/:nodeId", github_ctrl.getGithubRunWorkflowNode);

r.get(
  "/workflows",
  mdw.getUserFromCookies,
  withAuth(github_ctrl.listWorkflows)
);

export default r;
