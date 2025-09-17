import { Router } from "express";
import * as ctrl from "../controllers/areaServices.controllers";

const router : Router = Router();

router.get("/", ctrl.listServices);

router.get("/:id", ctrl.servicesById);

export default router;
