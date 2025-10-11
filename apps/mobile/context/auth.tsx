import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchMe, logoutUser, fetchSessionToken, tokenToSession } from '~/services/auth';
import { removeToken, getToken, saveToken } from '~/services/token';
import { getApi } from '~/services/config';

declare enum UserRole {
  basic = 'basic',
  admin = 'admin',
  premium = 'premium',
}
interface IUser {
  // @TEMP -> import from shared @repos/types
  _id: any;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  services: any[];
}

type AuthContextType = {
  user: Omit<IUser, 'password'> | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  resyncAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<Omit<IUser, 'password'> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  async function refreshUser() {
    try {
      const res = await fetchMe();
      if (res?.user) setUser(res.user);
      else setUser(null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
      setIsAuthenticated(true);
    }
  }

  async function logout() {
    try {
      await logoutUser();
    } catch {}
    await removeToken();
    setUser(null);
  }

  async function resyncAuth() {
    try {
      const storedToken = await getToken();
      if (storedToken) {
        await tokenToSession(storedToken);
        await refreshUser();
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
      throw new Error('Failed to resync authentication');
    }
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await getApi();
      } catch {}

      try {
        const storedToken = await getToken();
        console.log('Hydrated token from storage:', !!storedToken);
        if (!storedToken) {
          try {
            const tokenRes = await fetchSessionToken();
            console.log('Fetched session token:', tokenRes);
            if (tokenRes?.token) {
              await saveToken(tokenRes.token);
            }
          } catch {}
        }
      } catch {}

      if (!mounted) return;
      await refreshUser();
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAuthenticated, refreshUser, logout, resyncAuth }}>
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
