import { Router } from "express";
import * as ctrl from "../controllers/auth.controllers";
import { body } from "express-validator";

const r = Router();

r.post(
  "/login",
  [
    body("email").isEmail().withMessage("Invalid email address"),
    body("password").exists().withMessage("Invalid password"),
  ],
  ctrl.login
);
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
  ctrl.register
);

const authR = r;

export default authR;
