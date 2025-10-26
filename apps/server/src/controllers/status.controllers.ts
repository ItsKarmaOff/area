import { Request, Response } from "express";
import { ActionType, ServiceType } from "@repo/types";
import { actions } from "@repo/actions";

export async function alive(req: Request, res: Response) {
  // Désactiver la mise en cache pour que le mobile reçoive toujours 200 et jamais un 304
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate"
  );
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("Surrogate-Control", "no-store");

  return res.status(200).json({ status: "ok", msg: "alive" });
}

interface IAboutService {
  name: string;
  actions: {
    name: string;
    description: string;
    variables: string[];
  }[];
  reactions: {
    name: string;
    description: string;
  }[];
}

interface IAbout {
  client: {
    host: string | undefined;
  };
  server: {
    current_time: number;
    services: IAboutService[];
  };
}

export async function aboutJson(req: Request, res: Response) {
  const services: IAboutService[] = [];
  for (const serviceName of Object.values(ServiceType)) {
    const serviceActions = [];
    const serviceReactions = [];

    for (const action of actions) {
      if (action.service === serviceName) {
        if (action.type === ActionType.action) {
          serviceActions.push({
            name: action.title,
            description: action.description,
            variables: action.variables,
          });
        } else if (action.type === ActionType.reaction) {
          serviceReactions.push({
            name: action.title,
            description: action.description,
          });
        }
      }
    }
    services.push({
      name: serviceName,
      actions: serviceActions,
      reactions: serviceReactions,
    });
  }

  const serverData: IAbout = {
    client: {
      host: process.env.WEB_URL,
    },
    server: {
      current_time: Math.floor(Date.now() / 1000),
      services: services,
    },
  };
  return res.status(200).json(serverData);
}
