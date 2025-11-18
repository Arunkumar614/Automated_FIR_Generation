import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

interface User {
  stationCode: string;
  stationName: string;
  district?: string;
}

interface AuthContextType {
  user: User | null;
  login: (stationCode: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for stored session on mount and verify token
  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = localStorage.getItem('fir_user');
      const token = localStorage.getItem('fir_token');
      
      if (storedUser && token) {
        try {
          // Verify token with backend
          const response = await authAPI.verify();
          if (response.success) {
            setUser(response.user);
          } else {
            // Token invalid, clear storage
            localStorage.removeItem('fir_user');
            localStorage.removeItem('fir_token');
          }
        } catch (error) {
          // Token invalid or expired
          localStorage.removeItem('fir_user');
          localStorage.removeItem('fir_token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (stationCode: string, password: string): Promise<boolean> => {
    try {
      const response = await authAPI.login(stationCode, password);
      
      if (response.success && response.user) {
        setUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('fir_user');
      localStorage.removeItem('fir_token');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, loading }}>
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

