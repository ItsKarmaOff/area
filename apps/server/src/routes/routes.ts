import express from "express";
import usersR from "./users.routes";

export function launchRoutes(app: express.Express) {
  app.use("/users", usersR);
}
