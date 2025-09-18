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
  body.role = "basic";
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/register",
    body,
  });
  return response;
}

export async function updateGoogleToken(token: string) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/login/google",
    body: { token: token },
  });
  return response;
}
