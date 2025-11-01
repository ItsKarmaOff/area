export interface IToken {
  name: string;
  email: string;
  role: string;
}

export interface IValidTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

export interface IErrorTokenResponse {
  error: string;
  error_description: string;
}

export type ITokenResponse = IValidTokenResponse | IErrorTokenResponse;

export interface ISlackOAuthSuccess {
  ok: true;
  access_token: string;
  token_type?: string;
  scope?: string;
  bot_user_id?: string;
  app_id?: string;
  team?: {
    id: string;
    name: string;
  };
  authed_user?: {
    id: string;
    scope?: string;
    access_token?: string;
    token_type?: string;
  };
}

export interface ISlackOAuthError {
  ok: false;
  error: string;
}

export type ISlackOAuthResponse = ISlackOAuthSuccess | ISlackOAuthError;
