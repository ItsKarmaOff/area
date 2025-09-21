import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchMe, logoutUser } from '~/services/auth';
import { removeToken } from '~/services/token';

declare enum UserRole {
    basic = "basic",
    admin = "admin",
    premium = "premium"
}
interface IUser {
    _id: any;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    services: any[];
}

type AuthContextType = {
  user: Omit<IUser, "password"> | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<Omit<IUser, "password"> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  async function refreshUser() {
    try {
      const res = await fetchMe();
      if (res?.user) setUser(res.user);
      else setUser(null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    await removeToken();
    setUser(null);
  }

  useEffect(() => {
    refreshUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
