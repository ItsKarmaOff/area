import { IProviders } from '~/types';
import { fetchJSON, Methods } from './fetch';

export type ILogin = { email: string; password: string };
export type IRegister = { name: string; email: string; password: string; role?: string };

export async function loginUser(body: ILogin) {
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/login',
    body,
    token: '',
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
    token: '',
  });
  return response;
}

export async function fetchSessionToken() {
  const response = await fetchJSON<any>({
    method: Methods.GET,
    path: '/auth/session-token',
  });
  return response;
}

export async function tokenToSession(token: string) {
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/auth/token-session',
    token,
    body: {},
  });
  return response;
}

export async function registerUser(body: IRegister) {
  const requestBody = { ...body, role: 'basic' };
  const response = await fetchJSON<any>({
    method: Methods.POST,
    path: '/register',
    body: requestBody,
    token: '',
  });
  return response;
}

export async function updateGoogleToken({ credential }: { credential: string }) {
  const response = await fetchJSON<IProviders>({
    method: Methods.POST,
    path: `/login/google`,
    body: {
      credential: credential,
      name: '',
    },
    token: '',
  });
  return response;
}
