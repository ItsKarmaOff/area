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

/**
 * Handles PUT requests to update a user by email address.
 *
 * @remarks
 * Updates user information based on the provided email address and request body.
 *
 * @swagger
 * /users/{email}/email:
 *   put:
 *     summary: Update a user by email address
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         description: The email address of the user to update
 *         schema:
 *           type: string
 *           format: email
 *           example: "user@example.com"
 *     requestBody:
 *       required: true
 *       description: User data to update
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: The user's full name
 *                 example: "John Doe"
 *               password:
 *                 type: string
 *                 description: The user's new password
 *                 example: "newPassword123"
 *               role:
 *                 type: string
 *                 description: The user's role in the system
 *                 example: "admin"
 *     responses:
 *       200:
 *         description: User updated successfully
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
 *                   description: The user's updated full name
 *                 email:
 *                   type: string
 *                   description: The user's email address
 *                 password:
 *                   type: string
 *                   description: The user's encrypted password
 *                 role:
 *                   type: string
 *                   description: The user's updated role
 *       400:
 *         description: Invalid email format or request data
 *       404:
 *         description: User not found with the provided email
 */
r.put("/:email/email", ctrl.updateUsersByEmail);

/**
 * Handles DELETE requests to remove a user by email address.
 *
 * @remarks
 * Permanently deletes a user from the system based on the provided email address.
 *
 * @swagger
 * /users/{email}/email:
 *   delete:
 *     summary: Delete a user by email address
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         description: The email address of the user to delete
 *         schema:
 *           type: string
 *           format: email
 *           example: "user@example.com"
 *     responses:
 *       204:
 *         description: User deleted successfully (no content)
 *       400:
 *         description: Invalid email format
 *       404:
 *         description: User not found with the provided email
 */
r.delete("/:email/email", ctrl.deleteUsersByEmail);

const usersR : Router = r;

export default usersR;
