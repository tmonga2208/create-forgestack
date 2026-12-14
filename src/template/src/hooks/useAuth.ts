import {
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  type User,
} from "firebase/auth";
import { auth } from "../lib/firebase";

const provider = new GoogleAuthProvider();

// Same shape as the other hooks: check `success`, read `error.code` for the Firebase reason.
interface AuthResult<T = void> {
  success: boolean;
  data?: T | null;
  error?: unknown;
}

const handleSignIn = async (email: string, password: string): Promise<AuthResult<User>> => {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, data: user };
  } catch (error) {
    console.error(error);
    return { success: false, error };
  }
};

const handleSignUp = async (email: string, password: string): Promise<AuthResult<User>> => {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    return { success: true, data: user };
  } catch (error) {
    console.error(error);
    return { success: false, error };
  }
};

const handleLogout = async (): Promise<AuthResult> => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error };
  }
};

const handleGoogleAuth = async (): Promise<AuthResult<User>> => {
  try {
    const { user } = await signInWithPopup(auth, provider);
    return { success: true, data: user };
  } catch (error) {
    console.error(error);
    return { success: false, error };
  }
};

const handleResetPassword = async (email: string): Promise<AuthResult> => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error };
  }
};

export { handleSignIn, handleLogout, handleGoogleAuth, handleSignUp, handleResetPassword };
export type { AuthResult };
