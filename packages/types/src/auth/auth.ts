import { IOauthProvider } from "../schemas/Users";

export interface ILogin {
  email: string;
  password: string;
}

export interface IRegister {
  name: string;
  email: string;
  role: string;
  password?: string;
  providers?: IOauthProvider;
}
export interface IRegisterFormData extends IRegister {
  confirmPassword: string;
}

export interface IProviders {
  credential: string;
  name: string;
}
