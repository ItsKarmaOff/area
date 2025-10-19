import { Router } from "express";
import * as ctrl from "../controllers/auth.controllers";
import { body } from "express-validator";
import { sendErrors } from "../middlewares/expressValidator.middleware";
import * as mdw from "../middlewares/auth.middlewares";
import { withAuth } from "../utils/withAuth";

const r = Router();

r.get("/auth/me", mdw.getUserFromCookies, withAuth(ctrl.getMe));
r.get(
  "/auth/session-token",
  mdw.getUserFromCookies,
  withAuth(ctrl.getSessionToken)
);
r.post("/auth/token-session", ctrl.tokenToSession);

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

r.post(
  "/login/google",
  [body("credential").notEmpty().withMessage("Credential required")],
  sendErrors,
  mdw.verifyGoogleToken,
  ctrl.loginGoogle
);

r.post("/logout", ctrl.logout);

r.delete(
  "/delete_account",
  mdw.getUserFromCookies,
  withAuth(ctrl.deleteAccount)
);

const authR: Router = r;

export default authR;
