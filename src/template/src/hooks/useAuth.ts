import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { authErrorCode, authErrorMessage } from "../lib/auth-errors";
import { auth, isFirebaseConfigured } from "../lib/firebase";

/**
 * Every helper resolves to a result and never throws, so forms can show `message`.
 * `code` is the Firebase error code (e.g. "auth/invalid-email") when there is one.
 */
export type AuthResult<T = void> =
  | { success: true; data: T; error?: undefined }
  | { success: false; data?: undefined; error: unknown; code?: string; message: string };

const provider = new GoogleAuthProvider();

function failure(error: unknown): AuthResult<never> {
  return { success: false, error, code: authErrorCode(error), message: authErrorMessage(error) };
}

function success<T>(data: T): AuthResult<T> {
  return { success: true, data };
}

const NOT_CONFIGURED = { code: "auth/not-configured" };

async function run<T>(action: () => Promise<T>): Promise<AuthResult<T>> {
  if (!isFirebaseConfigured) return failure(NOT_CONFIGURED);
  try {
    return success(await action());
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error(error);
    return failure(error);
  }
}

const handleSignIn = (email: string, password: string): Promise<AuthResult<User>> =>
  run(async () => (await signInWithEmailAndPassword(auth, email.trim(), password)).user);

/** Creates the account and, when given, sets the display name on the Firebase user. */
const handleSignUp = (email: string, password: string, displayName?: string): Promise<AuthResult<User>> =>
  run(async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName?.trim()) await updateProfile(user, { displayName: displayName.trim() });
    return user;
  });

const handleGoogleAuth = (): Promise<AuthResult<User>> => run(async () => (await signInWithPopup(auth, provider)).user);

const handleLogout = (): Promise<AuthResult> => run(() => signOut(auth));

const handleResetPassword = (email: string): Promise<AuthResult> =>
  run(() => sendPasswordResetEmail(auth, email.trim()));

export { handleSignIn, handleSignUp, handleGoogleAuth, handleLogout, handleResetPassword };
