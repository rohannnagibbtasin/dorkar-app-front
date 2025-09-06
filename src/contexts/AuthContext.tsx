import { createContext } from 'react';

export interface AuthContextType {
  updateAuthStatus: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
