import { Request, Response } from "express";
import * as srvc from "../services/areaServices.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";

export async function listServices(req: Request, res: Response) {
  const services = await srvc.findAllServices();
  return res.send(services);
}

export async function servicesById(req: Request, res: Response) {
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


