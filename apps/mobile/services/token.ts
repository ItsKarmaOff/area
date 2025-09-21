// @TEMP -> Les tokens sont vidés à chaque reboot de l'app, il faut utiliser Expo SecureStore pour stocker de manière persistante
let memoryToken: string | null = null;

export async function saveToken(token: string) {
  memoryToken = token;
}

export async function getToken() {
  return memoryToken;
}

export async function removeToken() {
  memoryToken = null;
}
