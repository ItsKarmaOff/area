import React, { createContext, useContext } from "react";
import { useJwt } from "react-jwt";
import { useCookies } from "react-cookie";
import { IUser } from "@repo/types";

export interface AuthContextType {
  user: Omit<IUser, "password"> | null;
  isExpired: boolean;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [cookies] = useCookies(["auth"]);

  const token = cookies.auth?.token || null;
  const { decodedToken, isExpired } = useJwt<Omit<IUser, "password">>(
    token || ""
  );

  const hasValidCookies = Object.keys(cookies).length > 0 && cookies.auth;
  const isAuthenticated = hasValidCookies && token !== null && !isExpired;
  const value: AuthContextType = {
    user: isAuthenticated ? (decodedToken || null) : null,
    isExpired: hasValidCookies ? isExpired : true,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
