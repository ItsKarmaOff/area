import { fetchJSON, Methods } from './fetch';

export type ILogin = { email: string; password: string };
export type IRegister = { name: string; email: string; password: string; role?: string };

export async function loginUser(body: ILogin) {
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/login',
    body,
  });
  return response;
}

export async function fetchMe() {
  const response = await fetchJSON<any>({
    method: Methods.GET,
    path: '/auth/me',
  });
  return response;
}

export async function logoutUser() {
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/logout',
    body: {},
  });
  return response;
}

export async function registerUser(body: IRegister) {
  const requestBody = { ...body, role: 'basic' }; // @TEMP -> Insecure -> Toute personne ayant accès à l'API peut changer son rôle
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/register',
    body: requestBody,
  });
  return response;
}
