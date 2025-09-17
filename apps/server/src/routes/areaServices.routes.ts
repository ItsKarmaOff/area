import { Router } from "express";
import * as ctrl from "../controllers/areaServices.controllers";

const router: Router = Router();

router.get("/", ctrl.listServices);

router.get("/:id", ctrl.servicesById);

router.get("/:user_id", ctrl.servicesByUserId);

router.put("/:id", ctrl.updateServiceById);

router.post("/", ctrl.createService);

router.delete("/:id", ctrl.deleteServiceById);

export default router;
