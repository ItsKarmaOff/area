import { Router } from "express";
import * as ctrl from "../controllers/auth.controllers";
import { body } from "express-validator";
import { sendErrors } from "../middlewares/expressValidator.middleware";

const r = Router();

r.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Invalid email address"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    body("role").exists().isIn(["basic", "premium"]),
  ],
  sendErrors,
  ctrl.register
);

r.post(
  "/login",
  [
    body("email").isEmail().withMessage("Invalid email address"),
    body("password").exists().withMessage("Invalid password"),
  ],
  sendErrors,
  ctrl.login
);

r.put(
  "/login/:email/google",
  [body("credential").notEmpty().withMessage("Credential required")],
  sendErrors,
  ctrl.loginGoogle
);

const authR: Router = r;

export default authR;
