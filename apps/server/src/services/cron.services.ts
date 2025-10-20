import * as cron from "node-cron";
import { executeFlowFromTrigger } from "./flows.services";
import { FlowType, INodeCron } from "@repo/types";
import { Flow } from "../schemas/flows.schema";
import { Cron } from "../schemas/triggers.schema";
import { POLL_INTERVAL } from "@repo/actions";
import { Types } from "mongoose";

// Map pour stocker les tâches cron actives par nodeId
const activeCronTasks = new Map<string, cron.ScheduledTask>();
let cronPollingInterval: NodeJS.Timeout | undefined;

export function startCronPolling() {
  console.log("Starting Cron polling service...");

  // Première exécution immédiate
  pollCronJobs();

  // Puis tous les polls intervals pour détecter les changements de config
  cronPollingInterval = setInterval(pollCronJobs, POLL_INTERVAL);
}

export function stopCronPolling() {
  if (cronPollingInterval) {
    clearInterval(cronPollingInterval);
    cronPollingInterval = undefined;
  }
  activeCronTasks.forEach((task) => task.stop());
  activeCronTasks.clear();
  console.log("Cron polling service stopped");
}

async function pollCronJobs() {
  try {
    // Récupérer tous les flows qui utilisent le trigger cron ET qui sont actifs
    const flowsWithCron = await Flow.find({
      "nodes.type": FlowType.triggerSchedule,
      isActive: true,
    });

    if (flowsWithCron.length === 0) {
      // Arrêter toutes les tâches cron si aucun flow actif n'existe
      activeCronTasks.forEach((task) => task.stop());
      activeCronTasks.clear();
      return;
    }

    //console.log(
    //  `Found ${flowsWithCron.length} active flow(s) with Cron trigger`
    //);

    const activeNodeIds = new Set<string>();

    // Pour chaque flow, configurer ou mettre à jour les cron jobs
    for (const flow of flowsWithCron) {
      const cronNodes = flow.nodes.filter(
        (node) => node.type === FlowType.triggerSchedule
      );
      if (!cronNodes.length) continue;

      cronNodes.forEach(async (cronNode) => {
        const nodeIdStr = String(cronNode.nodeId);
        activeNodeIds.add(nodeIdStr);

        // Récupérer la configuration du noeud Cron
        const cronConfig = await Cron.findById(cronNode.nodeId);

        if (!cronConfig || !cronConfig.cronConfig?.cronExpression) {
          console.warn(`Cron node ${nodeIdStr} has no valid configuration`);
          return;
        }

        const cronExpression = cronConfig.cronConfig.cronExpression;
        const existingTask = activeCronTasks.get(nodeIdStr);

        // Si une tâche existe déjà, vérifier si la config a changé
        if (existingTask) {
          existingTask.stop();
          activeCronTasks.delete(nodeIdStr);
        }

        // Créer une nouvelle tâche cron
        try {
          console.log(
            `\n\nSetting up cron task for node ${nodeIdStr} with expression: ${cronExpression}`
          );
          const task = cron.schedule(cronExpression, async () => {
            console.log(
              `Cron trigger fired for node ${nodeIdStr} (${cronExpression})`
            );

            const node: INodeCron = {
              _id: new Types.ObjectId(nodeIdStr),
              flowId: new Types.ObjectId(String(cronConfig.flowId)),
              email: cronConfig.email,
              cronConfig: cronConfig.cronConfig,
            };
            await executeFlowFromTrigger(FlowType.triggerSchedule, node, {});
          });

          activeCronTasks.set(nodeIdStr, task);
          console.log(
            `Cron task initialized for node ${nodeIdStr} with expression: ${cronExpression}`
          );
        } catch (error) {
          console.error(
            `Failed to create cron task for node ${nodeIdStr}:`,
            error
          );
        }
      });
    }

    // Arrêter les tâches cron pour les nodes qui n'existent plus
    activeCronTasks.forEach((task, nodeId) => {
      if (!activeNodeIds.has(nodeId)) {
        console.log(`Stopping cron task for removed node ${nodeId}`);
        task.stop();
        activeCronTasks.delete(nodeId);
      }
    });
  } catch (error: unknown) {
    console.error("Error in Cron polling service:", error);
  }
}

// Fonction pour arrêter toutes les tâches cron (utile pour le cleanup)
export function stopAllCronTasks() {
  activeCronTasks.forEach((task) => task.stop());
  activeCronTasks.clear();
  console.log("All cron tasks stopped");
}

// Reload / initialize a single cron node (without polling all nodes)
export async function reloadCronNode(nodeId: string, runOnce = true) {
  try {
    const nodeIdStr = String(nodeId);

    // Stop existing task for this node if present
    const existing = activeCronTasks.get(nodeIdStr);
    if (existing) {
      existing.stop();
      activeCronTasks.delete(nodeIdStr);
      console.log(
        `Stopped existing cron task for node ${nodeIdStr} before reload`
      );
    }

    // Fetch configuration for this single node
    const cronConfig = await Cron.findById(nodeId);
    if (!cronConfig || !cronConfig.cronConfig?.cronExpression) {
      console.warn(
        `Cron node ${nodeIdStr} has no valid configuration - cannot reload`
      );
      return { ok: false, message: "no-config" };
    }

    const cronExpression = cronConfig.cronConfig.cronExpression;

    // Create and store the scheduled task just for this node
    try {
      const task = cron.schedule(cronExpression, async () => {
        console.log(
          `Cron trigger fired for node ${nodeIdStr} (${cronExpression}) [reload-initialized]`
        );
        if (!cronConfig) {
          console.error(
            `Cron config missing for node ${nodeIdStr} during execution`
          );
          return;
        }
        const node: INodeCron = {
            _id: new Types.ObjectId(nodeIdStr),
            flowId: new Types.ObjectId(String(cronConfig.flowId)),
            email: cronConfig.email,
            cronConfig: cronConfig.cronConfig,
          };
        await executeFlowFromTrigger(FlowType.triggerSchedule, node, {});
      });

      activeCronTasks.set(nodeIdStr, task);
      console.log(
        `Cron task initialized for node ${nodeIdStr} with expression: ${cronExpression}`
      );

      // Optionally run once immediately to initialize state
      if (runOnce) {
        console.log(
          `Running cron node ${nodeIdStr} once immediately (runOnce=true)`
        );
        const node: INodeCron = {
            _id: new Types.ObjectId(nodeIdStr),
            flowId: new Types.ObjectId(String(cronConfig.flowId)),
            email: cronConfig.email,
            cronConfig: { ...cronConfig.cronConfig, cronExpression },
          };
        await executeFlowFromTrigger(FlowType.triggerSchedule, node, {});
      }

      return { ok: true };
    } catch (error) {
      console.error(
        `Failed to create cron task for node ${nodeIdStr} on reload:`,
        error
      );
      return { ok: false, message: String(error) };
    }
  } catch (error) {
    console.error("Error in reloadCronNode:", error);
    return { ok: false, message: String(error) };
  }
}
