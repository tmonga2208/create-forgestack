/** Short, user-facing messages for the Firebase Auth errors people actually hit. */
const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/invalid-login-credentials": "That email and password don't match an account.",
  "auth/wrong-password": "That email and password don't match an account.",
  "auth/user-not-found": "That email and password don't match an account.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-password": "Enter your password.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/user-disabled": "This account has been turned off.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Couldn't reach the server. Check your connection and try again.",
  "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
  "auth/cancelled-popup-request": "The sign-in window was closed before finishing.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "auth/operation-not-allowed": "This sign-in method isn't turned on in Firebase.",
  "auth/unauthorized-domain": "This domain isn't allowed to sign in. Add it in Firebase Auth settings.",
  "auth/invalid-api-key": "Firebase isn't set up correctly. Check the API key in .env.local.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    "Firebase isn't set up correctly. Check the API key in .env.local.",
  "auth/not-configured": "Firebase isn't set up yet. Add your Firebase values to .env.local.",
};

const FALLBACK = "Something went wrong. Please try again.";

/** The Firebase error code (e.g. "auth/invalid-email"), if the value carries one. */
export function authErrorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

export function authErrorMessage(error: unknown): string {
  const code = authErrorCode(error);
  return (code && MESSAGES[code]) || FALLBACK;
}
