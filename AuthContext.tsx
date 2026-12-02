'use client';

import { createContext, useContext, useState } from 'react';

// ─── Auth context — local password-based auth only (no Supabase) ──────────────
const AuthContext = createContext<any>({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading] = useState(false);

  const value = {
    user,
    session: null,
    loading,
    signUp: async () => { throw new Error('Not implemented'); },
    signIn: async () => { throw new Error('Not implemented'); },
    signOut: async () => { setUser(null); },
    getCurrentUser: async () => null,
    isEmailVerified: () => false,
    getUserProfile: async () => null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
