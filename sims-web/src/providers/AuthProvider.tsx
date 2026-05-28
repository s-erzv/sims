'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Session, User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  role: string | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [supabase] = useState(() => createClient());
  const router = useRouter();

  useEffect(() => {
    const fetchRole = async (userId: string) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      setRole(profile?.role || null);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          setIsLoading(false);
          if (currentSession?.user) {
            void fetchRole(currentSession.user.id);
          }
        } else if (event === 'TOKEN_REFRESHED') {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
        } else if (event === 'SIGNED_OUT') {
          setSession(null);
          setUser(null);
          setRole(null);
          setIsLoading(false);
          router.push('/login');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, router]);

  const signOut = async () => {
    // Optimistic: clear local state immediately and navigate.
    // The SIGNED_OUT listener also redirects, but doing it here makes the UI
    // feel instant (~0ms) instead of waiting for the network round-trip.
    setSession(null);
    setUser(null);
    setRole(null);
    router.replace('/login');

    // 'local' scope only clears the local session — no server round-trip to
    // revoke the refresh token globally. From Indonesia → Supabase US region
    // the global call adds 500–1500ms.
    void supabase.auth.signOut({ scope: 'local' }).catch((error) => {
      console.error('Error during sign out:', error);
    });
  };

  const value = useMemo(() => ({
    session,
    user,
    role,
    isLoading,
    signOut,
  }), [session, user, role, isLoading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
