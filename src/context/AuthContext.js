import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loginApi,
  registerApi,
  fetchMeApi,
  initApiConfig,
  TOKEN_STORAGE_KEY,
} from '../services/api';

const USER_STORAGE_KEY = 'dztech_user_profile';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        await initApiConfig();
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_STORAGE_KEY),
          AsyncStorage.getItem(USER_STORAGE_KEY),
        ]);

        if (savedToken) {
          setToken(savedToken);
          if (savedUser) {
            setUser(JSON.parse(savedUser));
          }
          // Verify token freshness silently with backend
          try {
            const freshUser = await fetchMeApi();
            if (freshUser) {
              setUser(freshUser);
              await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(freshUser));
            }
          } catch (err) {
            if (err.status === 401) {
              await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
              setToken(null);
              setUser(null);
            }
          }
        }
      } catch {
        // Ignore restore failures
      } finally {
        setInitializing(false);
      }
    };

    restoreSession();
  }, []);

  const persistSession = async (authUser, authToken) => {
    setUser(authUser);
    setToken(authToken);
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, authToken);
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
  };

  const login = async (email, password) => {
    const data = await loginApi(email, password);
    await persistSession(data.user, data.token);
    return data.user;
  };

  const register = async (name, email, password) => {
    await registerApi(name, email, password);
    const data = await loginApi(email, password);
    await persistSession(data.user, data.token);
    return data.user;
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
  };

  const verifySession = async () => {
    const freshUser = await fetchMeApi();
    if (freshUser) {
      setUser(freshUser);
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(freshUser));
    }
    return freshUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        initializing,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        verifySession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
