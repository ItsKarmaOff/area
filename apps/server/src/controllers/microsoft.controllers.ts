import { Request, Response } from "express";
import * as area_srvc from "../services/areaServices.services";
import * as ms_srvc from "../services/microsoft.services";

export async function subscribeToOutlook(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) {
    return res.status(400).send("Missing service id.");
  };
  const livo_est_sobre = await area_srvc.findServiceById(id);
  if (!livo_est_sobre) {
    return res.status(400).send("Service doesn't exist.");
  }
  if (livo_est_sobre.expiresIn.getTime() < Date.now()) {
    // TODO - continuer pcq c'est pas fini
    ms_srvc.getNewToken(livo_est_sobre.refreshToken || "");
  }
  return res.send("OK");
}
