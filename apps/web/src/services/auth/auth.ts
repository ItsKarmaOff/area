import { fetchJSON, Methods } from "../fetch";
import { IRegister, ILogin, IProviders } from "@repo/types";

export async function loginUser(body: ILogin) {
  console.log("inside loginUser");
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/login",
    body,
    token: "",
  });
  return response;
}

export async function registerUser(body: IRegister) {
  body.role = "basic";
  const response = await fetchJSON<IRegister>({
    method: Methods.POST,
    path: "/register",
    body,
    token: "",
  });
  return response;
}

export async function updateGoogleToken({
  email,
  credential,
  name,
}: {
  email: string;
  credential: string;
  name: string;
}) {
  const response = await fetchJSON<IProviders>({
    method: Methods.PUT,
    path: `/login/${email}/google`,
    body: { credential: credential, name: name },
    token: "",
  });
  return response;
}
