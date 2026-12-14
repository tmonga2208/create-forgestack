import type { NextConfig } from "next";

import { missingFirebaseEnv } from "./src/lib/env";

// The app still builds without Firebase values (handy in CI), but say so loudly.
const missing = missingFirebaseEnv();
if (missing.length > 0) {
  console.warn(
    `\n⚠ ForgeStack: Firebase is not configured. Missing ${missing.join(", ")}.\n  Sign-in and data won't work until you add them to .env.local (or your host's env settings).\n`,
  );
}

/**
 * Security headers sent with every response. A full Content-Security-Policy is left out
 * on purpose: Firebase Auth needs its own script, frame and connect sources, which differ
 * per project. `frame-ancestors 'none'` is safe for everyone and stops clickjacking.
 * See README.md → "Security" to add a full CSP.
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // signInWithPopup needs the popup to talk back to this window.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ik.imagekit.io" },
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
