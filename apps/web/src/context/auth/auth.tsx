import React, { createContext } from "react";
import { useJwt } from "react-jwt";
import { useCookies } from "react-cookie";

export interface AuthContextType {
  email: string;
  isExpired: boolean;
  isAuthenticated: boolean;
  token: string;
  role?: string;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [cookies] = useCookies(["auth"]);
  if (Object.keys(cookies).length === 0 || !cookies.auth)
    return (
      <AuthContext.Provider value={undefined}>{children}</AuthContext.Provider>
    );
  const token = cookies.auth.token;
  const { decodedToken, isExpired } = useJwt<AuthContextType | null>(
    token || ""
  );
  const isAuthenticated = token !== null && !isExpired;

  const value: AuthContextType = {
    email: decodedToken?.email || "",
    isExpired: isExpired,
    isAuthenticated,
    role: decodedToken?.role || "",
    token,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
