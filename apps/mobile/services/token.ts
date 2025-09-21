import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'authToken';
let memoryToken: string | null = null;

export async function saveToken(token: string): Promise<void> {
  memoryToken = token;
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token); // @TEMP -> Pas de token renvoyé par le serveur mais direct un cookie
  } catch {}
}

export async function getToken(): Promise<string | null> {
  if (memoryToken) return memoryToken;
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    memoryToken = token;
    return token;
  } catch {
    return memoryToken;
  }
}

export async function removeToken(): Promise<void> {
  memoryToken = null;
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {}
}
