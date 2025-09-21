let apiUrl: string = 'http://192.168.1.98:8080';

export function getApi() {
  return apiUrl;
}

export function setApi(url: string) {
  apiUrl = url;
}

export default {
  getApi,
  setApi,
};
