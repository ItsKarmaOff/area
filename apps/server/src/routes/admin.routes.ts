import { Router } from "express";
import { getUserFromCookies } from "../middlewares/auth.middlewares";
import { requireAdmin } from "../middlewares/admin.middleware";
import * as ctrl from "../controllers/admin.controllers";

const router: Router = Router();

router.use(getUserFromCookies);
router.use(requireAdmin as any);

router.get("/statistics", ctrl.adminGetStatistics);

router.get("/users", ctrl.adminListAllUsers);
router.get("/users/:id", ctrl.adminGetUserById);
router.put("/users/:id", ctrl.adminUpdateUser);
router.delete("/users/:id", ctrl.adminDeleteUser);
router.patch("/users/:id/role", ctrl.adminUpdateUserRole);

router.get("/workflows", ctrl.adminListAllWorkflows);
router.get("/workflows/:id", ctrl.adminGetWorkflowById);
router.get("/workflows/user/:email", ctrl.adminGetWorkflowsByUser);
router.delete("/workflows/:id", ctrl.adminDeleteWorkflow);
router.patch("/workflows/:id/toggle", ctrl.adminToggleWorkflow);

export default router;
