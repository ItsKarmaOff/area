import { FlowType, IAreaService } from "@repo/types";
import qs from "querystring";
import * as area_srvc from "../services/areaServices.services";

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
      "Calendars.ReadWrite",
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
    console.log("Service error, won't create a subscription to outlook.");
    return;
  }

  try {
    const subscribe = await fetch(
      "https://graph.microsoft.com/v1.0/subscriptions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${service.accessToken}`,
        },
        body: JSON.stringify({
          changeType: "created",
          notificationUrl: `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/microsoft_api/webhook/outlook`,
          resource: "me/mailFolders('Inbox')/messages",
          expirationDateTime: new Date(
            Date.now() + 60 * 60 * 1000 * 12
          ).toISOString(), // 12 hours
          clientState: `${process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE}`,
        }),
      }
    );
    const data = await subscribe.json();
    if (data.error) {
      console.error("Error response from Microsoft Graph:", data.error);
      throw new Error(data.error.message);
    }
    const subscriptionId = data.id;
    await area_srvc.updateServiceById(String(service._id), {
      subscriptionIds: [
        ...service.subscriptionIds,
        { key: FlowType.newOutlookMail, value: subscriptionId },
      ],
    });
  } catch (err) {
    // console.error("Error creating subscription:", err);
    throw err;
  }
}

export async function deleteSubscription(service: IAreaService | null) {
  if (
    !service ||
    !service.subscriptionIds ||
    service.subscriptionIds.length === 0
  ) {
    console.log("Service error, won't delete a subscription to outlook.");
    return;
  }
  try {
    await fetch(
      `https://graph.microsoft.com/v1.0/subscriptions/${service?.subscriptionIds[0]}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${service?.accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("Subscription deleted successfully.");
    await area_srvc.updateServiceById(String(service._id), {
      subscriptionIds: service.subscriptionIds.filter(
        (obj) => obj.value !== service.subscriptionIds[0].value
      ),
    });
  } catch (err) {
    console.log("Failed to delete subscription:", err);
    throw err;
  }
}
