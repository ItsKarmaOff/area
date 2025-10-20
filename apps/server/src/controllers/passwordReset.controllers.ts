import { Request, Response } from "express";
import { errorF } from "../utils/send";
import { isEmailValid } from "../utils/isEmailValid";
import {
  findUsersByEmail,
  findUsersById,
  updateUserByEmail,
} from "../services/users.services";
import {
  IPasswordResetSchema,
  PasswordReset,
} from "../schemas/passwordReset.schema";
import * as u_google from "../services/google.services";
import { AreaService } from "../schemas/areaServices.schema";
import { IUser, ServiceType } from "@repo/types";

import bcrypt from "bcrypt";
import crypto from "crypto";

export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email || !isEmailValid(email)) {
      return res.status(400).json(errorF("Valid email is required"));
    }

    const user = await findUsersByEmail(email);
    if (!user) {
      return res.status(200).json({
        status: "ok",
        message: "If this email exists, a reset link has been sent",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await PasswordReset.deleteMany({ userId: user._id, used: false });

    await PasswordReset.create({
      userId: user._id,
      token: hashedToken,
      expiresAt,
    });

    const googleService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.google,
    });
    if (
      !googleService ||
      !googleService.refreshToken ||
      !googleService.accessToken
    ) {
      return res
        .status(400)
        .json(
          errorF(
            "No Google service linked to this account. Cannot send reset email."
          )
        );
    }

    await u_google.sendGoogleEmail({
      to: email,
      subject: "Password Reset Request",
      body: `Hello ${user.name},\n\nTo reset your password, please click the following link: http://localhost:8081/resetPassword?token=${resetToken}\n\nIf you did not request a password reset, please ignore this email.\n\nBest regards,\nYour App Team`,
      accessToken: googleService.accessToken,
      refreshToken: googleService.refreshToken,
    });

    console.log(`Password reset token for ${email}: ${resetToken}`);
    console.log(
      `Reset URL: http://localhost:8081/resetPassword?token=${resetToken}`
    );

    return res.status(200).json({
      status: "ok",
      message: "If this email exists, a reset link has been sent",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json(errorF("Server error"));
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res
        .status(400)
        .json(errorF("Token and new password are required"));
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json(errorF("Password must be at least 6 characters"));
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const resetRecord = await PasswordReset.findOne({
      token: hashedToken,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json(errorF("Invalid or expired reset token"));
    }

    if (!resetRecord.userId) {
      return res.status(404).json(errorF("User ID not found in reset record"));
    }
    const user = await findUsersById(resetRecord.userId as string);
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await updateUserByEmail(user.email, { password: hashedPassword });

    resetRecord.used = true;
    await resetRecord.save();

    await PasswordReset.deleteMany({ userId: resetRecord.userId });

    return res.status(200).json({
      status: "ok",
      message: "Password has been reset successfully",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json(errorF("Server error"));
  }
}

// Vérifier si un token est valide (optionnel, pour UX)
export async function verifyResetToken(req: Request, res: Response) {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res.status(400).json(errorF("Token is required"));
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const resetRecord = await PasswordReset.findOne({
      token: hashedToken,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json({
        status: "error",
        valid: false,
        message: "Invalid or expired token",
      });
    }

    return res.status(200).json({
      status: "ok",
      valid: true,
      message: "Token is valid",
    });
  } catch (err) {
    console.error("Verify token error:", err);
    return res.status(500).json(errorF("Server error"));
  }
}
