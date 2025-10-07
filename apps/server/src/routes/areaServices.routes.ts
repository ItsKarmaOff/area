import { Router } from "express";
import * as ctrl from "../controllers/areaServices.controllers";
import * as auth_mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const router: Router = Router();

router.get("/", ctrl.listServices);

router.post("/", ctrl.createService);

router.get("/:id", ctrl.serviceById);

router.put("/:id", ctrl.updateServiceById);

router.delete("/:id", ctrl.deleteServiceById);

router.get("/:user_id/user", ctrl.servicesByUserId);

router.get("/:provider/callback", ctrl.thirdServicesCallback);

router.post(
  "/:provider/url",
  auth_mdw.getUserFromCookies,
  withAuth(ctrl.thirdServicesUrl)
);

router.post("/:provider/callback", ctrl.thirdServicesCallbackMobile);

router.get(
  "/:provider/info",
  auth_mdw.getUserFromCookies,
  ctrl.thirdServiceInformations
);

export default router;
