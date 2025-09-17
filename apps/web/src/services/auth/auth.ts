import { fetchJSON, Methods } from "../fetch";
import { IRegister, ILogin } from "@repo/types";

export async function loginUser(body: ILogin) {
  console.log("inside loginUser");
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/login",
    body,
  });
  return response;
}

export async function regiserUser(body: IRegister) {
  console.log("inside loginUser");
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/register",
    body,
  });
  return response;
}
