
import { HttpMethod, IAction, ServiceType } from "@repo/types";

export const actions: IAction[] = [
  {
    service : ServiceType.gmail,
    name: "read_mail",
    description: "",
    endpoint: "/api/github",
    method: HttpMethod.GET,
    canBeTriggered: false
  }
]
