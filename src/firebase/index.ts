'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

/**
 * Initializes Firebase services safely.
 */
export function initializeFirebase() {
  if (typeof window === 'undefined') {
    return { firebaseApp: null as any, firestore: null as any, auth: null as any };
  }

  const isConfigValid = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'undefined';

  if (!isConfigValid) {
    console.warn(
      "AMALipaLibrary: Firebase configuration is missing. " +
      "Please add your NEXT_PUBLIC_FIREBASE_API_KEY and other keys to Project Settings in the sidebar."
    );
    // Return empty objects to prevent total app crash, 
    // but hooks will need to handle the null states.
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
