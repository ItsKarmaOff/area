import * as SecureStore from 'expo-secure-store';

const API_URL_KEY = 'apiUrl';
const DEFAULT_API_URL = 'http://192.168.1.98:8080';
let cachedApiUrl: string | null = null;

export async function getApi(): Promise<string> {
  if (cachedApiUrl) return cachedApiUrl;

  try {
    const storedUrl = await SecureStore.getItemAsync(API_URL_KEY);
    cachedApiUrl = storedUrl || DEFAULT_API_URL;
    return cachedApiUrl;
  } catch {
    cachedApiUrl = DEFAULT_API_URL;
    return cachedApiUrl;
  }
}

export async function setApi(url: string): Promise<void> {
  cachedApiUrl = url;
  try {
    await SecureStore.setItemAsync(API_URL_KEY, url);
  } catch {}
}

export function getApiSync(): string {
  return cachedApiUrl || DEFAULT_API_URL;
}

export default {
  getApi,
  setApi,
  getApiSync,
};
