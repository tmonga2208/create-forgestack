import "server-only";

import { createRemoteJWKSet, jwtVerify } from "jose";

import { firebaseEnv } from "@/lib/env";

/**
 * Verifies a Firebase ID token without the Admin SDK or a service account, by checking
 * its signature against Google's published keys, as Firebase documents for third-party
 * JWT libraries: https://firebase.google.com/docs/auth/admin/verify-id-tokens
 */
const GOOGLE_KEYS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export type VerifiedUser = { uid: string; email?: string };

export async function verifyIdToken(token: string, projectId = firebaseEnv.projectId): Promise<VerifiedUser | null> {
  if (!token || !projectId) return null;
  try {
    const { payload } = await jwtVerify(token, GOOGLE_KEYS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
    });
    if (typeof payload.sub !== "string" || payload.sub.length === 0) return null;
    return { uid: payload.sub, email: typeof payload.email === "string" ? payload.email : undefined };
  } catch {
    return null;
  }
}

/** The signed-in user behind a request's `Authorization: Bearer <Firebase ID token>` header. */
export async function getRequestUser(req: Request): Promise<VerifiedUser | null> {
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? verifyIdToken(match[1]) : null;
}
