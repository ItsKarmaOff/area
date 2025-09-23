import { HttpMethod, IAction, ServiceType } from "@repo/types";

export const actions: IAction[] = [
  {
    service: ServiceType.gmail,
    name: "list_of_mails",
    description: "get list of message IDs in the inbox",
    endpoint: "https://gmail.googleapis.com/gmail/v1/users/me/messages",
    method: HttpMethod.GET,
    canBeTriggered: true,
  },
  {
    service: ServiceType.gmail,
    name: "send_mail",
    description: "send mail to a specific email",
    endpoint: `https://gmail.googleapis.com/upload/gmail/v1/users/{userId}/messages/send`,
    method: HttpMethod.POST,
    canBeTriggered: true,
  },
];
