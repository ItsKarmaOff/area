import { Router } from "express";
import * as ctrl from "../controllers/alive.controllers";

const router: Router = Router();

router.get("/", ctrl.alive);

export default router;
