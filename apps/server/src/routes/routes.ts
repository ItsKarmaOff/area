import express from "express";
import usersR from "./users.routes";
import authR from "./auth.routes";

export function launchRoutes(app: express.Express) {
  app.use("/users", usersR);
  app.use("/", authR);
}
