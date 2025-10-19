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
      const cronNode = flow.nodes.find(
        (node) => node.type === FlowType.triggerSchedule
      );
      if (!cronNode) continue;

      const nodeIdStr = String(cronNode.nodeId);
      activeNodeIds.add(nodeIdStr);

      // Récupérer la configuration du noeud Cron
      const cronConfig = await Cron.findById(cronNode.nodeId);

      if (!cronConfig || !cronConfig.cronConfig?.cronExpression) {
        console.warn(`Cron node ${nodeIdStr} has no valid configuration`);
        continue;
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
        const task = cron.schedule(cronExpression, async () => {
          console.log(
            `Cron trigger fired for node ${nodeIdStr} (${cronExpression})`
          );

          const node: INodeCron = {
            _id: new Types.ObjectId(),
            flowId: new Types.ObjectId(),
            email: "",
            cronConfig: cronConfig.cronConfig,
          };
          await executeFlowFromTrigger(FlowType.triggerSchedule, node, {});
          /*TODO-NICO
            nodeId: nodeIdStr,
            flowId: String(flow._id),
            email: flow.email,
            cronExpression,
            triggeredAt: new Date().toISOString(),
          */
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
