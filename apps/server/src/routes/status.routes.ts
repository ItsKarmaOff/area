import { Router } from "express";
import * as ctrl from "../controllers/status.controllers";

const router: Router = Router();

router.get("/", ctrl.alive);

router.get("/about.json", ctrl.aboutJson);

export default router;
