# AGENTS.md

Notes for AI coding agents working in this ForgeStack project.

## Stack
- Next.js (App Router) with TypeScript, code under `src/`
- Firebase: Auth, Firestore, Realtime Database and Storage, set up in `src/lib/firebase.ts`
- Tailwind CSS v4 and shadcn/ui components in `src/components/ui`
- Light and dark theme via `src/context/theme-context.tsx` and `src/components/theme-button.tsx`

## Commands
- `npm install` installs dependencies
- `npm run dev` starts the dev server on http://localhost:3000
- `npm run build` makes a production build (needs the Firebase values in `.env.local`)
- `npm run lint` runs ESLint

## Configuration
Firebase config lives in `.env.local` (never commit it):
`NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_DATABASE_URL`,
`NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`,
`NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`.
Image uploads use ImageKit through `src/app/api/upload/route.ts` and `src/hooks/useImageKit.ts`.

## Where things are
- `src/hooks/useAuth.ts`: `handleSignIn`, `handleSignUp`, `handleGoogleAuth`, `handleLogout`, `handleResetPassword`; each returns `{ success, data?, error? }`
- `src/hooks/useDB.ts`: Firestore helpers (`addData`, `getData`, `getCollection`, `deleteData`); each returns `{ success, data?, error? }`
- `src/hooks/useRealtimeDB.ts`: Realtime Database helpers with the same result shape; `subscribeToData` returns a function that stops listening
- `src/hooks/useStorage.ts` (`uploadFile` with optional progress, `getFileURL`, `deleteFile`) and `src/hooks/useImageKit.ts`: file uploads
- `src/context/usercontext.tsx`: the signed-in user (`useUser()` gives `user` and `loading`)
- `src/app/`: routes; `src/app/api/`: route handlers

## Conventions
- Use the hooks above instead of calling Firebase directly from components.
- Components that use hooks, context or browser APIs need `"use client"` at the top.
- Import from `src` with the `@/` alias, e.g. `@/components/ui/button`.
- Ready-made parts built on these hooks (auth card, uploads, live lists, waitlist and more): https://forgestack-parts.vercel.app. Add one with `npx shadcn@latest add https://forgestack-parts.vercel.app/r/<name>.json`.
