import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadApiBaseUrl } from '../config/api';
import { setUnauthorizedHandler } from '../services/apiClient';
import * as onboardingService from '../services/onboardingService';
import { clearToken, getToken, saveToken } from '../storage/secureToken';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const signOut = useCallback(async () => {
    await clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
    });

    (async () => {
      await loadApiBaseUrl();
      try {
        const token = await getToken();
        if (token) {
          const profile = await onboardingService.getProfile();
          setUser(profile);
        }
      } catch {
        await clearToken();
        setUser(null);
      } finally {
        setInitializing(false);
      }
    })();
  }, [signOut]);

  const signUp = useCallback(async (payload) => {
    const data = await onboardingService.register(payload);
    await saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signIn = useCallback(async (email, password) => {
    const data = await onboardingService.login(email, password);
    await saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await onboardingService.getProfile();
    setUser(profile);
    return profile;
  }, []);

  return (
    <AuthContext.Provider value={{ user, initializing, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
