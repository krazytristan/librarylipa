'use client';

import { useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '../provider';

/**
 * A hook that provides the current authenticated user and the loading state.
 * Initializes with a safe default state to prevent hydration mismatches
 * and null-pointer errors during the initial render.
 */
export function useUser() {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If auth is not yet available, we stay in loading state
    if (!auth) {
      return;
    }

    // Set initial user state if already available synchronously
    if (auth.currentUser) {
      setUser(auth.currentUser);
      setLoading(false);
    }

    // Listen for authentication state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
