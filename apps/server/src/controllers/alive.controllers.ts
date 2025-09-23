import { Request, Response } from "express";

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
