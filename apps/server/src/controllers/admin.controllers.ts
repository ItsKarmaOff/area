import { Request, Response } from "express";
import { errorF } from "../utils/send";
import * as userService from "../services/users.services";
import * as flowService from "../services/flows.services";
import { UserRole, IUser, IFlow } from "@repo/types";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../types/express";

function sanitizeUser(user: IUser): Omit<IUser, "password"> {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

function toPlainObject<T>(doc: T): T {
  if (doc && typeof doc === "object" && "toObject" in doc) {
    return (doc as { toObject: () => T }).toObject();
  }
  return doc;
}

export async function adminListAllUsers(req: Request, res: Response) {
  try {
    const users = await userService.findAllUsers();
    if (!users) {
      return res.status(404).json(errorF("No users found"));
    }

    const sanitizedUsers = users.map((user: IUser) => {
      const userObj = toPlainObject(user);
      return sanitizeUser(userObj);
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

export async function adminGetUserById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid user ID format"));
    }

    const user = await userService.findUsersById(id);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const userObj = toPlainObject(user);
    const userWithoutPassword = sanitizeUser(userObj);

    res.json({
      status: "success",
      data: userWithoutPassword,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminUpdateUser(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid user ID format"));
    }

    const user = await userService.findUsersById(id);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    if (updates.role && !Object.values(UserRole).includes(updates.role)) {
      return res.status(400).json(errorF("Invalid role value"));
    }

    if (updates.password) {
      delete updates.password;
    }

    const updatedUser = await userService.updateUserByEmail(
      user.email,
      updates
    );

    if (!updatedUser) {
      return res.status(404).json(errorF("Failed to update user"));
    }

    const updatedUserObj = toPlainObject(updatedUser);
    const userWithoutPassword = sanitizeUser(updatedUserObj);

    res.json({
      status: "success",
      message: "User updated successfully",
      data: userWithoutPassword,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminDeleteUser(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid user ID format"));
    }

    const user = await userService.findUsersById(id);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const currentUser = (req as AuthenticatedRequest).user;
    if (currentUser && currentUser._id.toString() === id) {
      return res.status(400).json(errorF("You cannot delete your own account"));
    }

    await userService.deleteUserByEmail(user.email);

    res.json({
      status: "success",
      message: "User deleted successfully",
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminUpdateUserRole(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid user ID format"));
    }

    if (!role || !Object.values(UserRole).includes(role)) {
      return res.status(400).json(errorF("Invalid or missing role value"));
    }

    const user = await userService.findUsersById(id);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const currentUser = (req as AuthenticatedRequest).user;
    if (currentUser && currentUser._id.toString() === id) {
      return res.status(400).json(errorF("You cannot change your own role"));
    }

    const updatedUser = await userService.updateUserByEmail(user.email, {
      role,
    });

    if (!updatedUser) {
      return res.status(404).json(errorF("Failed to update user role"));
    }

    const updatedUserObj = toPlainObject(updatedUser);
    const userWithoutPassword = sanitizeUser(updatedUserObj);

    res.json({
      status: "success",
      message: "User role updated successfully",
      data: userWithoutPassword,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminListAllWorkflows(req: Request, res: Response) {
  try {
    const flows = await flowService.findAllFlows();
    if (!flows) {
      return res.status(404).json(errorF("No workflows found"));
    }

    res.json({
      status: "success",
      count: flows.length,
      data: flows,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminGetWorkflowById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid workflow ID format"));
    }

    const flow = await flowService.findAllFlows();
    const workflow = flow?.find((f: IFlow) => f._id.toString() === id);

    if (!workflow) {
      return res.status(404).json(errorF("Workflow not found"));
    }

    res.json({
      status: "success",
      data: workflow,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminGetWorkflowsByUser(req: Request, res: Response) {
  try {
    const { email } = req.params;

    const user = await userService.findUsersByEmail(email);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const workflows = await flowService.findFlowsByUserEmail(email);

    res.json({
      status: "success",
      count: workflows?.length || 0,
      data: workflows || [],
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminDeleteWorkflow(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid workflow ID format"));
    }

    const flows = await flowService.findAllFlows();
    const workflow = flows?.find((f: IFlow) => f._id.toString() === id);

    if (!workflow) {
      return res.status(404).json(errorF("Workflow not found"));
    }

    await flowService.deleteFlow(id, workflow.email);

    res.json({
      status: "success",
      message: "Workflow deleted successfully",
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminToggleWorkflow(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errorF("Invalid workflow ID format"));
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json(errorF("isActive must be a boolean"));
    }

    const flows = await flowService.findAllFlows();
    const workflow = flows?.find((f: IFlow) => f._id.toString() === id);

    if (!workflow) {
      return res.status(404).json(errorF("Workflow not found"));
    }

    const updatedWorkflow = await flowService.toggleFlowActive(
      id,
      workflow.email,
      isActive
    );

    res.json({
      status: "success",
      message: "Workflow status updated successfully",
      data: updatedWorkflow,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function adminGetStatistics(req: Request, res: Response) {
  try {
    const users = await userService.findAllUsers();
    const workflows = await flowService.findAllFlows();

    const stats = {
      totalUsers: users?.length || 0,
      totalWorkflows: workflows?.length || 0,
      activeWorkflows: workflows?.filter((w: IFlow) => w.isActive).length || 0,
      inactiveWorkflows:
        workflows?.filter((w: IFlow) => !w.isActive).length || 0,
      usersByRole: {
        admin:
          users?.filter((u: IUser) => u.role === UserRole.admin).length || 0,
        premium:
          users?.filter((u: IUser) => u.role === UserRole.premium).length || 0,
        basic:
          users?.filter((u: IUser) => u.role === UserRole.basic).length || 0,
      },
    };

    res.json({
      status: "success",
      data: stats,
    });
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}
