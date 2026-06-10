'use client';

import { useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '../provider';

/**
 * A hook that provides the current authenticated user and the loading state.
 * Handles cases where the auth service might not be initialized yet.
 */
export function useUser() {
  const auth = useAuth();
  
  // Use optional chaining to safely access currentUser
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [loading, setLoading] = useState(auth ? !auth.currentUser : true);

  useEffect(() => {
    // If auth is not yet available, we stay in loading state
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
