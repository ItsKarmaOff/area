import { Router } from "express";
import * as ctrl from "../controllers/spotify.controllers";

const router: Router = Router();

router.get("/node/:nodeId", ctrl.getSpotifyNode);
router.put("/node/:nodeId", ctrl.updateSpotifyNode);

export default router;
