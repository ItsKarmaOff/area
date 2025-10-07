export interface IToken {
  name: string;
  email: string;
  role: string;
}

export interface IValidTokenResponse {
    access_token: string;
    refresh_token: string;
    expires_in: number;
}

export interface IErrorTokenResponse {
    error: string;
    error_description: string;
}

export type ITokenResponse = IValidTokenResponse | IErrorTokenResponse;
