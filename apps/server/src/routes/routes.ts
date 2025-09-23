import express from "express";
import areaServicesR from "./areaServices.routes";
import usersR from "./users.routes";
import authR from "./auth.routes";
import flowR from "./flows.routes";
import triggerR from "./triggers.routes";

export function launchRoutes(app: express.Express) {
  app.use("/triggersR", triggerR);
  app.use("/flows", flowR);
  app.use("/services", areaServicesR);
  app.use("/users", usersR);
  app.use("/", authR);
}
