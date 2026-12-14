/**
 * Public configuration, read once and checked in one place.
 *
 * Next.js inlines NEXT_PUBLIC_* values at build time only when they are written out
 * in full, so each variable is referenced by name below (no dynamic lookups).
 */

export const firebaseEnv = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export type FirebaseEnv = typeof firebaseEnv;

/** The Firebase values the app cannot run without, with the variable that holds each. */
export const REQUIRED_FIREBASE_ENV = {
  apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
} as const satisfies Partial<Record<keyof FirebaseEnv, string>>;

/** Names of the required Firebase variables that are empty or missing. */
export function missingFirebaseEnv(env: Partial<FirebaseEnv> = firebaseEnv): string[] {
  return (Object.keys(REQUIRED_FIREBASE_ENV) as (keyof typeof REQUIRED_FIREBASE_ENV)[])
    .filter((key) => !env[key]?.trim())
    .map((key) => REQUIRED_FIREBASE_ENV[key]);
}

export const isFirebaseConfigured = missingFirebaseEnv().length === 0;

/** The public URL of the site, used for metadata, the sitemap and robots.txt. */
export const siteUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined),
);

export function normalizeSiteUrl(value: string | undefined): string {
  const url = value?.trim();
  if (!url) return "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

/** The ImageKit URL endpoint, given either as a full URL or as the ImageKit ID alone. */
export function imageKitUrlEndpoint(value = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT): string | undefined {
  const endpoint = value?.trim();
  if (!endpoint) return undefined;
  return endpoint.startsWith("http") ? endpoint.replace(/\/+$/, "") : `https://ik.imagekit.io/${endpoint}`;
}
