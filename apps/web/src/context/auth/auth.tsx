import React, { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IUser } from "@repo/types";
import { useNavigate } from "react-router-dom";
import { fetchMe } from "@/services/auth/auth";
import { fetchJSON, Methods } from "@/services/fetch";

export interface AuthContextType {
  user: Omit<IUser, "password"> | null;
  isAuthenticated: boolean;
  role?: string;
  isLoading: boolean;
  token: string;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    retry: false,
  });

  async function logout() {
    await fetchJSON<unknown>({
      method: Methods.POST,
      path: "/logout",
      token: "",
      body: {},
    });
    queryClient.removeQueries({ queryKey: ["me"] });
    navigate("/login");
  }

  const value: AuthContextType = {
    user: data?.user || null,
    isAuthenticated: !!data?.user,
    isLoading,
    logout,
    token: "",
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
