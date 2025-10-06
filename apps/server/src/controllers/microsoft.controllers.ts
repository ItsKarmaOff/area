import { Request, Response } from "express";
import * as area_srvc from "../services/areaServices.services";
import * as ms_srvc from "../services/microsoft.services";

export async function subscribeToOutlook(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).send("Missing service id.");
  let livo_est_sobre = await area_srvc.findServiceById(id);
  if (!livo_est_sobre) {
    return res.status(400).send("Service doesn't exist.");
  }
  if (livo_est_sobre.expiresIn.getTime() <= Date.now()) {
    try {
      const ress = await ms_srvc.refreshAccessToken(
        livo_est_sobre.refreshToken || ""
      );
      console.log(ress);
      if (!ress.access_token || !ress.refresh_token) {
        return res.status(401).send("No new tokens for microsoft");
      }
      livo_est_sobre = await area_srvc.updateServiceById(id, {
        accessToken: ress.access_token,
        refreshToken: ress.refresh_token,
        expiresIn: new Date(Date.now() + ress.expires_in * 1000),
      });
    } catch (err) {
      return res
        .status(500)
        .send("Could not refresh tokens for microsoft.");
    }
  }
  try {
    await ms_srvc.createSubscription(livo_est_sobre);
  } catch (err) {
    // console.log(err);
    return res.status(500).send("Could not subscribe to outlook.");
  }
  return res.send("Subscribed to outlook");
}

export async function unsubscribeFromOutlook(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).send("Missing service id.");
  const livo_est_sobre = await area_srvc.findServiceById(id);
  if (!livo_est_sobre) {
    return res.status(400).send("Service doesn't exist.");
  }
  try {
    await ms_srvc.deleteSubscription(livo_est_sobre);
  } catch (err) {
    // console.log(err);
    return res.status(500).send("Could not unsubscribe from outlook.");
  }
  return res.send("Unsubscribed from outlook");
}


export async function handleOutlookWebhook(req: Request, res: Response) {
  const validationToken = req.query.validationToken;
  if (validationToken) {
    console.log("Validation token received:", validationToken);
    res.status(200).send(validationToken);
    return;
  }
  const notifications = req.body.value;
  if (notifications && Array.isArray(notifications)) {
    notifications.forEach(notification => {
      console.log("Notification received:", notification);
    });
  } else {
    console.log("No notifications received or invalid format.");
  }
  return res.status(202).send("Webhook received");
}
