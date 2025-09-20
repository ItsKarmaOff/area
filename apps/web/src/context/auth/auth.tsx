import React, { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { IUser } from "@repo/types";
import { useNavigate } from "react-router-dom";
import { fetchMe } from "@/services/auth/auth";

export interface AuthContextType {
  user: Omit<IUser, "password"> | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  // logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    retry: false,
  });

  // const logout = () => {
  //   fetch("/auth/logout", { method: "POST", credentials: "include" });
  //   navigate("/");
  // };

  const value: AuthContextType = {
    user: data?.user || null,
    isAuthenticated: !!data?.user,
    isLoading,
    // logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
