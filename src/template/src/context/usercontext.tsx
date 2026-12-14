"use client";

import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { getData } from "../hooks/useDB";
import { auth, isFirebaseConfigured } from "../lib/firebase";

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  /** True until Firebase has said whether someone is signed in. */
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/** Builds the app's user from the Firebase user and the optional `users/{uid}` profile doc. */
async function loadUser(firebaseUser: FirebaseUser): Promise<User> {
  const profile = await getData<Partial<User>>(`users/${firebaseUser.uid}`);
  const data = profile.success ? profile.data : null;
  return {
    uid: firebaseUser.uid,
    email: data?.email || firebaseUser.email,
    displayName: data?.displayName || firebaseUser.displayName,
    photoURL: data?.photoURL || firebaseUser.photoURL,
  };
}

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const next = firebaseUser ? await loadUser(firebaseUser) : null;
      if (!active) return;
      setUser(next);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return <UserContext.Provider value={{ user, setUser, loading }}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export type { User, UserContextType };
