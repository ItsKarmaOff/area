import { Response } from "express";
import { Flow } from "../schemas/flows.schema";
import { errorF } from "../utils/send";
import { AuthenticatedRequest } from "../types/express";
import mongoose from "mongoose";

/**
 * @swagger
 * /flows/{flowId}/errors:
 *   get:
 *     summary: Get all node execution errors for a flow
 *     tags: [Flows]
 *     parameters:
 *       - in: path
 *         name: flowId
 *         required: true
 *         schema:
 *           type: string
 *         description: Flow ID
 *     responses:
 *       200:
 *         description: Flow errors retrieved successfully
 *       404:
 *         description: Flow not found
 */
export async function getFlowErrors(req: AuthenticatedRequest, res: Response) {
  try {
    const { flowId } = req.params;
    const user = req.user;

    if (!mongoose.Types.ObjectId.isValid(flowId)) {
      return res.status(400).json(errorF("Invalid flow ID"));
    }

    const flow = await Flow.findOne({ _id: flowId, email: user.email });
    if (!flow) {
      return res.status(404).json(errorF("Flow not found"));
    }

    const nodesWithErrors = flow.nodes.filter(
      (node) =>
        node.lastExecutionError !== null &&
        node.lastExecutionError !== undefined
    );

    return res.json({
      status: "success",
      data: {
        flowId,
        errorCount: nodesWithErrors.length,
        nodes: nodesWithErrors.map((node) => ({
          nodeId: node.nodeId.toString(),
          type: node.type,
          label: node.label,
          error: node.lastExecutionError,
        })),
      },
    });
  } catch (error: unknown) {
    console.error("Error fetching flow errors:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch errors";
    return res.status(500).json(errorF(message));
  }
}

/**
 * @swagger
 * /flows/{flowId}/nodes/{nodeId}/errors:
 *   delete:
 *     summary: Clear execution error for a specific node
 *     tags: [Flows]
 *     parameters:
 *       - in: path
 *         name: flowId
 *         required: true
 *         schema:
 *           type: string
 *         description: Flow ID
 *       - in: path
 *         name: nodeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Node ID
 *     responses:
 *       200:
 *         description: Error cleared successfully
 *       404:
 *         description: Flow or node not found
 */
export async function clearNodeErrors(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { flowId, nodeId } = req.params;
    const user = req.user;

    if (
      !mongoose.Types.ObjectId.isValid(flowId) ||
      !mongoose.Types.ObjectId.isValid(nodeId)
    ) {
      return res.status(400).json(errorF("Invalid flow or node ID"));
    }

    const result = await Flow.updateOne(
      { _id: flowId, email: user.email, "nodes.nodeId": nodeId },
      { $set: { "nodes.$.lastExecutionError": null } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json(errorF("Flow or node not found"));
    }

    return res.json({
      status: "success",
      message: "Error cleared successfully",
    });
  } catch (error: unknown) {
    console.error("Error clearing node error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to clear error";
    return res.status(500).json(errorF(message));
  }
}
