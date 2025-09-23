import { fetchJSON, Methods } from "../fetch";
import { IRegister, ILogin, IProviders, IUser } from "@repo/types";

export async function loginUser(body: ILogin) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: "/login",
    body,
    token: "",
  });
  return response;
}

export async function registerUser(body: IRegister) {
  const requestBody = { ...body, role: "basic" };
  const response = await fetchJSON<IRegister>({
    method: Methods.POST,
    path: "/register",
    body: requestBody,
    token: "",
  });
  return response;
}

export async function updateGoogleToken({
  credential,
}: {
  credential: string;
}) {
  const response = await fetchJSON<IProviders>({
    method: Methods.POST,
    path: `/login/google`,
    body: {
      credential: credential,
      name: "",
    },
    token: "",
  });
  return response;
}

export async function fetchMe() {
  const response = fetchJSON<Omit<IUser, "password">>({
    method: Methods.GET,
    path: "/auth/me",
    token: "",
  });
  return response;
}
