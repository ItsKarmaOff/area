import { Router } from "express";
import * as ctrl from "../controllers/users.controllers";

const r = Router();

r.get("/", ctrl.listUsers);
r.get("/:id", ctrl.usersById);

const usersR = r;

export default usersR;
