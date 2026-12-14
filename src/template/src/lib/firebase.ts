import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

import { firebaseEnv, isFirebaseConfigured, missingFirebaseEnv } from "./env";

/**
 * Stand-in values used only when the Firebase variables are missing, so the app can
 * still build and render (for example in CI). Every helper checks
 * `isFirebaseConfigured` first and returns a clear error instead of calling Firebase.
 */
const NOT_CONFIGURED: FirebaseOptions = {
  apiKey: "not-configured",
  authDomain: "not-configured.firebaseapp.com",
  projectId: "not-configured",
  storageBucket: "not-configured.firebasestorage.app",
  databaseURL: "https://not-configured-default-rtdb.firebaseio.com",
  appId: "not-configured",
};

if (!isFirebaseConfigured && typeof window !== "undefined") {
  console.error(
    `[ForgeStack] Firebase is not configured. Add ${missingFirebaseEnv().join(", ")} to .env.local and restart the dev server.`,
  );
}

const config: FirebaseOptions = isFirebaseConfigured
  ? Object.fromEntries(Object.entries(firebaseEnv).filter(([, value]) => value))
  : NOT_CONFIGURED;

// Reuse the app on hot reload instead of initialising it twice.
const app = getApps().length ? getApp() : initializeApp(config);

const auth = getAuth(app);
const db = getFirestore(app);
const database = getDatabase(app);
const storage = getStorage(app);

export { app, auth, database, db, storage, isFirebaseConfigured };
