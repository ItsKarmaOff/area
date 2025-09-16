import { Router } from "express";
import * as ctrl from "../controllers/users.controllers";

const r = Router();

/**
 * Handles GET requests to list all users.
 *
 * @remarks
 * Returns a list of user objects.
 *
 * @swagger
 * /users:
 *   get:
 *     summary: Retrieve a list of users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: A list of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   password:
 *                     type: string
 *                   role:
 *                     type: string
 */
r.get("/", ctrl.listUsers);

/**
 * Handles GET requests to retrieve a user by ID.
 *
 * @remarks
 * Returns a single user object based on the provided ID.
 *
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Retrieve a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The unique identifier of the user
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: User found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   description: The user's unique identifier
 *                 name:
 *                   type: string
 *                   description: The user's full name
 *                 email:
 *                   type: string
 *                   description: The user's email address
 *                 password:
 *                   type: string
 *                   description: The user's encrypted password
 *                 role:
 *                   type: string
 *                   description: The user's role in the system
 *       400:
 *         description: Invalid user ID format
 *       404:
 *         description: User not found
 */
r.get("/:id", ctrl.usersById);

/**
 * Handles GET requests to retrieve a user by email address.
 *
 * @remarks
 * Returns a single user object based on the provided email address.
 *
 * @swagger
 * /users/{email}/email:
 *   get:
 *     summary: Retrieve a user by email address
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         description: The email address of the user
 *         schema:
 *           type: string
 *           format: email
 *           example: "user@example.com"
 *     responses:
 *       200:
 *         description: User found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   description: The user's unique identifier
 *                 name:
 *                   type: string
 *                   description: The user's full name
 *                 email:
 *                   type: string
 *                   description: The user's email address
 *                 password:
 *                   type: string
 *                   description: The user's encrypted password
 *                 role:
 *                   type: string
 *                   description: The user's role in the system
 *       400:
 *         description: Invalid email format
 *       404:
 *         description: User not found with the provided email
 */
r.get("/:email/email", ctrl.usersByEmail);

const usersR = r;

export default usersR;
