import React, { createContext, useEffect } from "react";
import { useJwt } from "react-jwt";
import { useCookies } from "react-cookie";

export interface AuthContextType {
  email: string;
  isExpired: boolean;
  isAuthenticated: boolean;
  role: "admin" | "founder" | "investor";
  startupId: number;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [cookies] = useCookies(["auth"]);
  if (!cookies) return;
  const token = cookies.auth.token;
  const { decodedToken, isExpired } = useJwt<AuthContextType | null>(
    token || ""
  );
  const isAuthenticated = token !== null && !isExpired;
  useEffect(() => {}, [token, decodedToken, isExpired, isAuthenticated]);

  const value: AuthContextType = {
    email: decodedToken?.email || "",
    isExpired: isExpired ? true : false,
    isAuthenticated,
    role: decodedToken?.role || "investor",
    startupId: parseInt(decodedToken?.startupId?.toString() || "0"),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
