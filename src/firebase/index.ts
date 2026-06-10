'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

/**
 * Initializes Firebase services safely.
 * Returns null for services if initialization fails (e.g., missing API key).
 */
export function initializeFirebase() {
  if (typeof window === 'undefined') {
    return { firebaseApp: null as any, firestore: null as any, auth: null as any };
  }

  // Check if API key is present before attempting initialization to avoid crashes
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey === '' || firebaseConfig.apiKey === 'undefined') {
    console.warn("AMALipaLibrary: Firebase API Key is missing. Check your environment variables.");
    return { firebaseApp: null as any, firestore: null as any, auth: null as any };
  }

  try {
    const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const firestore = getFirestore(firebaseApp);
    const auth = getAuth(firebaseApp);
    return { firebaseApp, firestore, auth };
  } catch (error) {
    console.error("AMALipaLibrary: Firebase initialization failed:", error);
    return { firebaseApp: null as any, firestore: null as any, auth: null as any };
  }
}

export * from './provider';
export * from './client-provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
