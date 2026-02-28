
import React, { createContext, useState, useContext, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (callback?: () => void) => void;
  logout: (callback?: () => void) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // In a real app, this would be determined by a token, e.g., localStorage.getItem('token')
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const login = (callback?: () => void) => {
    // Simulate successful login
    setIsAuthenticated(true);
    if (callback) callback();
  };

  const logout = (callback?: () => void) => {
    // Simulate logout
    setIsAuthenticated(false);
    if (callback) callback();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
