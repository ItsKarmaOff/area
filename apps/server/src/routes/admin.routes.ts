import { Router } from "express";
import { getUserFromCookies } from "../middlewares/auth.middlewares";
import * as auth_mdw from "../middlewares/auth.middlewares";
import * as ctrl from "../controllers/admin.controllers";

const router: Router = Router();

router.get(
  "/statistics",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminGetStatistics
);

router.get(
  "/users",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminListAllUsers
);
router.get(
  "/users/:id",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminGetUserById
);
router.put(
  "/users/:id",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminUpdateUser
);
router.delete(
  "/users/:id",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminDeleteUser
);
router.put(
  "/users/:id/role",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminUpdateUserRole
);

router.get(
  "/workflows",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminListAllWorkflows
);
router.get(
  "/workflows/:id",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminGetWorkflowById
);
router.get(
  "/workflows/user/:email",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminGetWorkflowsByUser
);
router.delete(
  "/workflows/:id",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminDeleteWorkflow
);
router.put(
  "/workflows/:id/toggle",
  auth_mdw.getUserFromCookies,
  auth_mdw.requireAdmin,
  ctrl.adminToggleWorkflow
);

export default router;
