import { Router } from "express";
import * as ctrl from "../controllers/users.controllers";

const r = Router();


r.get("/", ctrl.listUsers);


r.get("/:id", ctrl.usersById);


r.get("/:email/email", ctrl.usersByEmail);


r.put("/:email/email", ctrl.updateUsersByEmail);

const usersR : Router = r;

export default usersR;
