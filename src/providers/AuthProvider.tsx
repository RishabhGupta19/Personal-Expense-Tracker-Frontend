import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import {
  clearConnection,
  getBaseUrl,
  getToken,
  setBaseUrl,
  setToken,
} from '@/lib/api/storage';

interface AuthValue {
  token: string;
  baseUrl: string;
  signIn: (token: string, baseUrl: string) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setCurrentToken] = useState(() => getToken());
  const [baseUrl, setCurrentBaseUrl] = useState(() => getBaseUrl());

  const signIn = useCallback((nextToken: string, nextBaseUrl: string) => {
    setToken(nextToken);
    setBaseUrl(nextBaseUrl);
    setCurrentToken(nextToken.trim());
    setCurrentBaseUrl(nextBaseUrl.trim().replace(/\/+$/, ''));
  }, []);

  const signOut = useCallback(async () => {
    clearConnection();
    setCurrentToken('');
    queryClient.clear();
    queryClient.removeQueries();
    // Remove cached API responses so another account's data cannot linger.
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
    }
  }, [queryClient]);

  useEffect(() => {
    const onUnauthorized = () => {
      void signOut();
    };
    window.addEventListener('paisa:unauthorized', onUnauthorized);
    return () => window.removeEventListener('paisa:unauthorized', onUnauthorized);
  }, [signOut]);

  const value = useMemo(
    () => ({ token, baseUrl, signIn, signOut }),
    [token, baseUrl, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
