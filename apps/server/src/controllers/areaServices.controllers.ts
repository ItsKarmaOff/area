import { Request, Response } from "express";
import * as srvc from "../services/areaServices.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { AreaService } from "../schemas/areaServices.schema";
import { IAreaService } from "@repo/types";
import { User } from "../schemas/users.schema";

export async function listServices(req: Request, res: Response) {
  const services = await srvc.findAllServices();
  return res.send(services);
}

export async function serviceById(req: Request, res: Response) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }
  const service = await srvc.findServiceById(id);
  if (!service) {
    return res.status(404).json(errorF("Service not found."));
  }
  return res.send(service);
}

export async function servicesByUserId(req: Request, res: Response) {
  const { user_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(user_id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }

  const services = await AreaService.find({ userId: user_id });
  return res.send(services);
}

export async function updateServiceById(req: Request, res: Response) {
  const { id } = req.params;
  const body: Partial<IAreaService> = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }
  const updated = await srvc.updateServiceById(id, body);
  if (!updated) {
    return res
      .status(404)
      .json(errorF("Service not found therefore can't be updated."));
  }
  return res.send(updated);
}

export async function createService(req: Request, res: Response) {
  const body: Partial<IAreaService> = req.body;

  const newService = await srvc.createService(body);
  if (!newService)
    return res.status(400).json(errorF("Service can't be created."));

  await User.findByIdAndUpdate(newService.userId, {
    $push: { services: newService._id },
  });

  return res.status(201).send(newService);
}

export async function deleteServiceById(req: Request, res: Response) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json(errorF("Id is not a valid Object Id."));
  }

  const deleted = await srvc.deleteServiceById(id);
  if (!deleted) {
    return res.status(404).json(errorF(`Service not found: ${id}`));
  }
  return res.send(deleted);
}

export async function servicesCallback(req: Request, _res: Response) {
  const {provider} = req.params;
  console.log(provider);
}
