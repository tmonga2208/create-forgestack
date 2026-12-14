# ForgeStack app

A Next.js (App Router) + Firebase + Tailwind CSS starter, made with [create-forgestack](https://github.com/tmonga2208/create-forgestack).

## Quick start

```sh
npm install
cp .env.example .env.local   # skip if create-forgestack already wrote .env.local
npm run dev
```

Open http://localhost:3000. Until the Firebase values are filled in, a notice at the top of the page lists what's missing.

Needs Node.js 22.12 or newer.

## What's inside

- **Next.js 16** (App Router, TypeScript strict mode) with code under `src/`
- **Firebase** Auth (email/password, Google, password reset), Firestore, Realtime Database and Storage
- **ImageKit** image uploads through server routes, so the private key never reaches the browser
- **Tailwind CSS 4** and shadcn/ui components (`src/components/ui`), light and dark themes
- **Vitest** + Testing Library, **ESLint**, **Prettier**, and a GitHub Actions workflow
- Security headers, Firebase security rules, SEO metadata, `robots.txt` and `sitemap.xml`

## Scripts

| Script                                    | What it does                        |
| ----------------------------------------- | ----------------------------------- |
| `npm run dev`                             | Dev server on http://localhost:3000 |
| `npm run build` / `npm start`             | Production build and server         |
| `npm run lint`                            | ESLint                              |
| `npm run typecheck`                       | TypeScript, no output               |
| `npm test` / `npm run test:watch`         | Vitest                              |
| `npm run format` / `npm run format:check` | Prettier                            |
| `npm run check`                           | Lint, typecheck and tests together  |

## Environment variables

All of them are listed in `.env.example`.

| Variable                            | Where it's used                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_FIREBASE_*`            | Firebase web config. Public by design; rules protect data.                               |
| `NEXT_PUBLIC_SITE_URL`              | Canonical URL for metadata, sitemap and robots. Falls back to the Vercel production URL. |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Optional. Your ImageKit ID or URL endpoint.                                              |
| `IMAGEKIT_PRIVATE_KEY`              | Optional. **Server only.** Never prefix it with `NEXT_PUBLIC_`.                          |

The required Firebase values are checked in `src/lib/env.ts`. Without them the app still builds (so CI works without secrets), prints a warning, and shows a setup notice; the auth helpers return a clear "Firebase isn't set up" error instead of crashing.

## Firebase setup

1. Create a project at https://console.firebase.google.com and add a **Web app**. Copy its config into `.env.local`.
2. In **Authentication → Sign-in method**, turn on Email/Password and Google.
3. Create a **Firestore** database, and **Storage** / **Realtime Database** if you use them.
4. Deploy the security rules in this repo (they start closed and allow each user only their own data):

   ```sh
   npx firebase-tools login
   npx firebase-tools use --add
   npx firebase-tools deploy --only firestore:rules,storage,database
   ```

5. When you deploy, add your domain in **Authentication → Settings → Authorized domains**.

## Using the hooks

```ts
import { handleSignIn } from "@/hooks/useAuth";

const result = await handleSignIn(email, password);
if (!result.success) setError(result.message); // e.g. "That email and password don't match an account."
```

- `src/hooks/useAuth.ts`: `handleSignIn`, `handleSignUp(email, password, displayName?)`, `handleGoogleAuth`, `handleLogout`, `handleResetPassword`. Each resolves to `{ success: true, data }` or `{ success: false, code, message, error }` and never throws (`error.code` is the raw Firebase code).
- `src/hooks/useDB.ts`: Firestore `addData`, `getData`, `getCollection`, `deleteData`.
- `src/hooks/useRealtimeDB.ts`: Realtime Database helpers. `subscribeToData` returns an unsubscribe function: call it on unmount.
- `src/hooks/useStorage.ts`: Firebase Storage `uploadFile` (optional `onProgress` 0 to 100), `getFileURL`, `deleteFile`.
- `src/hooks/useImageKit.ts`: `sendData(file)` and `fetchPhotos()` for the signed-in user's images.
- `src/context/usercontext.tsx`: `useUser()` gives `{ user, loading, setUser }`.

## Image uploads (ImageKit)

`POST /api/upload` and `GET /api/images` run on the server with `IMAGEKIT_PRIVATE_KEY`. Each request must carry the user's Firebase ID token (`useImageKit` adds it for you); the server checks it against Google's public keys, so no service account is needed. Files go to `/users/<uid>` in ImageKit, must be JPEG, PNG, WebP, GIF or AVIF, and can be up to 4 MB (rules in `src/lib/upload-rules.ts`).

## Security

- `next.config.ts` sends security headers on every response (no framing, `nosniff`, strict referrer, HSTS, permissions policy).
- A full Content-Security-Policy isn't set by default, because Firebase Auth needs project-specific sources. To add one, extend `securityHeaders` with `script-src`, `connect-src` (`*.googleapis.com`, `*.firebaseio.com`) and `frame-src` (`<project>.firebaseapp.com`) for your project, and test sign-in afterwards.
- Code in `src/lib/server/` imports `server-only`, so the build fails if a Client Component imports it.

## Deploying

Vercel works out of the box: import the repo, add the variables from `.env.example`, and deploy. Any host that runs `npm run build && npm start` on Node 22 works too.

## Ready-made parts

Auth cards, upload dropzones, live lists, a waitlist form and more, built on these hooks: https://forgestack-parts.vercel.app

## Learn more

- ForgeStack docs: https://forgestack-docs.vercel.app
- Next.js: https://nextjs.org/docs
- Firebase: https://firebase.google.com/docs
