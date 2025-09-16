import { Router } from "express";
import * as ctrl from "../controllers/auth.controllers";
import { body } from "express-validator";
import { sendErrors } from "../middlewares/expressValidator.middleware";

const r = Router();

/**
 * @swagger
 * /register:
 *   post:
 *     summary: Register user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John"
 *               email:
 *                 type: string
 *                 example: "john@example.com"
 *               password:
 *                 type: string
 *                 example: "secret123"
 *               role:
 *                  type: string
 *                  example: "premium"
 *
 *     responses:
 *       200:
 *         description: User successfully logged in
 *       400:
 *         description: Invalid input
 */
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

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: "john@example.com"
 *               password:
 *                 type: string
 *                 example: "secret123"
 *     responses:
 *       200:
 *         description: User successfully logged in
 *       400:
 *         description: Invalid input
 */

r.post(
  "/login",
  [
    body("email").isEmail().withMessage("Invalid email address"),
    body("password").exists().withMessage("Invalid password"),
  ],
  sendErrors,
  ctrl.login
);

const authR : Router = r;

export default authR;
