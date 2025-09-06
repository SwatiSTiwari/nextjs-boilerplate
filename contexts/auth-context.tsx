'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@/types';
import { apiClient } from '@/lib/api-client';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, name?: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token and validate it
    const token = localStorage.getItem('auth-token');
    if (token) {
      apiClient.get('/auth/me')
        .then((response) => {
          if (response.success) {
            setUser(response.data);
          } else {
            localStorage.removeItem('auth-token');
          }
        })
        .catch(() => {
          localStorage.removeItem('auth-token');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    const response = await apiClient.post('/auth/signin', { email, password });
    if (response.success && response.data) {
      localStorage.setItem('auth-token', response.data.token);
      setUser(response.data.user);
    }
    return response;
  };

  const signUp = async (email: string, password: string, name?: string) => {
    const response = await apiClient.post('/auth/signup', { email, password, name });
    if (response.success && response.data) {
      localStorage.setItem('auth-token', response.data.token);
      setUser(response.data.user);
    }
    return response;
  };

  const signOut = async () => {
    localStorage.removeItem('auth-token');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}