import { Router } from "express";
import * as passwordResetCtrl from "../controllers/passwordReset.controllers";

const r = Router();

r.post("/forgot-password", passwordResetCtrl.forgotPassword);

r.post("/reset-password", passwordResetCtrl.resetPassword);

r.get("/verify-reset-token", passwordResetCtrl.verifyResetToken);

const passwordResetR: Router = r;

export default passwordResetR;
