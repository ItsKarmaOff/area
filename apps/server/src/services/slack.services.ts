import { IAreaService } from "@repo/types";
import qs from "querystring";

export async function refreshAccessToken(refreshToken: string) {
  const url = `https://login.microsoftonline.com/common/oauth2/v2.0/token`;
  const body = {
    client_id: process.env.VITE_MICROSOFT_CLIENT_ID,
    client_secret: process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    scope: [
      "openid",
      "profile",
      "email",
      "offline_access",
      "User.Read",
      "Mail.Read",
      "Mail.ReadWrite",
    ].join(" "),
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: qs.stringify(body),
  });
  return response.json();
}

export async function createSubscription(service: IAreaService | null) {
  if (!service) {
    console.log("Service error, won't create a subscription.");
    return;
  }

  // try {

  // } catch (err) {
  //   console.error("Error creating subscription:", err);
  //   throw err;
  // }
}

export async function deleteSubscription(service: IAreaService | null) {
  if (!service) {
    console.log("Service error, won't delete a subscription.");
    return;
  }
  return;
}
