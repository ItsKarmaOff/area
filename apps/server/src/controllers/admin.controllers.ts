import { Request, Response } from "express";
import { errorF } from "../utils/send";
import * as userService from "../services/users.services";

export async function adminListAllUsers(req: Request, res: Response) {
  try {
    const users = await userService.findAllUsers();
    if (!users) {
      return res.status(404).json(errorF("No users found"));
    }

    const sanitizedUsers = users.map((user: any) => {
      const userObj = user.toObject ? user.toObject() : user;
      const { password, ...userWithoutPassword } = userObj;
      return userWithoutPassword;
    });

    res.json({
      status: "success",
      count: sanitizedUsers.length,
      data: sanitizedUsers,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}
