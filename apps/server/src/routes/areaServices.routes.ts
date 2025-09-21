import { Router } from "express";
import * as ctrl from "../controllers/areaServices.controllers";

const router: Router = Router();

router.get("/", ctrl.listServices);

router.post("/", ctrl.createService);

router.get("/:id", ctrl.serviceById);

router.put("/:id", ctrl.updateServiceById);

router.delete("/:id", ctrl.deleteServiceById);

router.get("/:user_id/user", ctrl.servicesByUserId);

router.get("/:provider/callback", ctrl.servicesCallback)

export default router;
