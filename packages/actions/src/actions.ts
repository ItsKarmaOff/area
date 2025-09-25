import { HttpMethod, IAction, ServiceType } from "@repo/types";

export const googleActions: IAction[] = [
  {
    service: ServiceType.google,
    name: "gmail_list_of_mails",
    description: "get list of message IDs in the inbox",
    endpoint: "https://gmail.googleapis.com/gmail/v1/users/me/messages",
    method: HttpMethod.GET,
    canBeTriggered: true,
  },
  {
    service: ServiceType.google,
    name: "gmail_send_mail",
    description: "send mail to a specific email",
    endpoint: `https://gmail.googleapis.com/upload/gmail/v1/users/{userId}/messages/send`,
    method: HttpMethod.POST,
    canBeTriggered: true,
  },
];

// export const microsoftActions: IAction[] = [
//   {
//     service: ServiceType.microsoft,
//     name: ""
//   }
// ]

export const actions: IAction[] = [...googleActions];
