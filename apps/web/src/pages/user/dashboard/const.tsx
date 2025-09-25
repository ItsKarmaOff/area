import Google from "@/assets/google.svg";
import Facebook from "@/assets/facebook.svg";
import Discord from "@/assets/discord.svg";
import Microsoft from "@/assets/microsoft.svg";
import Linkedin from "@/assets/linkedin.svg";
import Github from "@/assets/github.svg";
import Gitlab from "@/assets/gitlab.svg";
import { HttpMethod, IAction, ServiceType } from "@repo/types";

import { Plus, Trash2, Settings, Globe } from "lucide-react";
import { actions } from "@repo/actions";

export const ServiceLogo: Record<ServiceType, string> = {
  google: Google,
  facebook: Facebook,
  discord: Discord,
  microsoft: Microsoft,
  linkedin: Linkedin,
  github: Github,
  gitlab: Gitlab,
};

export const getMethodIcon = (method: HttpMethod) => {
  switch (method) {
    case HttpMethod.GET:
      return <Globe className="h-4 w-4 text-blue-500" />;
    case HttpMethod.POST:
      return <Plus className="h-4 w-4 text-green-500" />;
    case HttpMethod.PUT:
      return <Settings className="h-4 w-4 text-yellow-500" />;
    case HttpMethod.DELETE:
      return <Trash2 className="h-4 w-4 text-red-500" />;
    default:
      return <Globe className="h-4 w-4 text-gray-500" />;
  }
};

export const getServiceActions = (serviceType: ServiceType): IAction[] => {
  return actions.filter((action: IAction) => action.service === serviceType);
};

export function getOAuthUrl(type: string) {
  const redirectUri =
    "http://localhost:8080/services/{provider}/callback".replace(
      "{provider}",
      type
    );
  console.log("Redirect URI:", redirectUri);

  switch (type) {
    case "google":
      return (
        `https://accounts.google.com/o/oauth2/v2/auth?` +
        new URLSearchParams({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          redirect_uri: redirectUri,
          response_type: "code",
          scope:
            "openid email profile https://www.googleapis.com/auth/calendar.readonly",
          access_type: "offline",
          prompt: "consent",
        }).toString()
      );

    // case "discord":
    //   return `https://discord.com/api/oauth2/authorize?` +
    //     new URLSearchParams({
    //       client_id: import.meta.env.VITE_DISCORD_CLIENT_ID,
    //       redirect_uri: redirectUri,
    //       response_type: "code",
    //       scope: "identify email connections",
    //     }).toString();

    case "microsoft":
      return (
        `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
        new URLSearchParams({
          client_id: import.meta.env.VITE_MICROSOFT_CLIENT_ID,
          redirect_uri: redirectUri,
          response_type: "code",
          response_mode: "query",
          scope: [
            "openid",
            "profile",
            "offline_access",
            "User.Read",
            "Calendars.ReadWrite",
          ].join(" "),
        }).toString()
      );

    case "linkedin":
      return (
        `https://www.linkedin.com/oauth/v2/authorization?` +
        new URLSearchParams({
          response_type: "code",
          client_id: import.meta.env.VITE_LINKEDIN_CLIENT_ID,
          redirect_uri: redirectUri,
          scope: "openid profile email",
        }).toString()
      );

    default:
      throw new Error(`Unknown service: ${type}`);
  }
}
