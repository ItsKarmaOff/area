import { Request, Response } from "express";
import { errorF } from "../utils/send";
import axios from "axios";
import { Google } from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { ServiceType } from "@repo/types";

/* Controller for Google nodes */

export async function createGoogleNode(req: Request, res: Response) {
  try {
    const { flowId, email, from, subject, to } = req.body;

    if (!flowId || !email) {
      return res.status(400).json(errorF("Missing flowId or email"));
    }

    const googleNode = new Google({
      flowId,
      email,
      from: from || undefined,
      subject: subject || undefined,
      to: to || undefined,
    });

    await googleNode.save();

    return res.status(201).json({
      success: true,
      node: googleNode,
    });
  } catch (error) {
    console.error("Error creating Google node:", error);
    return res.status(500).json(errorF("Failed to create Google node"));
  }
}

export async function updateGoogleNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { from, subject, to, message } = req.body;

    const googleNode = await Google.findById(nodeId);
    if (!googleNode) {
      return res.status(404).json(errorF("Google node not found"));
    }

    const updatedNode = await Google.findByIdAndUpdate(
      nodeId,
      {
        from: from || undefined,
        subject: subject || undefined,
        to: to || undefined,
        message: message || undefined,
      },
      { new: true }
    );

    return res.status(200).json({
      from: updatedNode?.from,
      to: updatedNode?.to,
      subject: updatedNode?.subject,
      message: updatedNode?.message,
    });
  } catch (error) {
    console.error("Error updating Google node:", error);
    return res.status(500).json(errorF("Failed to update Google node"));
  }
}

export async function getGoogleNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const googleNode = await Google.findById(nodeId);

    if (!googleNode) {
      return res.status(404).json(errorF("Google node not found"));
    }

    return res.status(200).json({
      from: googleNode.from,
      to: googleNode.to,
      subject: googleNode.subject,
      message: googleNode.message,
    });
  } catch (error) {
    console.error("Error fetching Google node:", error);
    return res.status(500).json(errorF("Failed to fetch Google node"));
  }
}
