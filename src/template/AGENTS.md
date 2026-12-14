# AGENTS.md

Notes for AI coding agents working in this ForgeStack project.

## Stack

- Next.js 16 (App Router) with strict TypeScript, code under `src/`, Node.js 22.12+
- Firebase: Auth, Firestore, Realtime Database and Storage, set up in `src/lib/firebase.ts`
- Tailwind CSS v4 and shadcn/ui components in `src/components/ui`
- Light and dark theme via `src/context/theme-context.tsx` and `src/components/theme-button.tsx`

## Commands

- `npm install` installs dependencies
- `npm run dev` starts the dev server on http://localhost:3000
- `npm run check` runs lint, typecheck and tests; run it before you finish a change
- `npm run build` makes a production build (works without Firebase values, with a warning)
- `npm run format` formats with Prettier

## Configuration

All variables are listed in `.env.example`; local values go in `.env.local` (never commit it).
`src/lib/env.ts` reads and checks the public ones. `IMAGEKIT_PRIVATE_KEY` is server-only:
never prefix it with `NEXT_PUBLIC_` and never read it outside `src/lib/server/`.

## Where things are

- `src/hooks/useAuth.ts`: `handleSignIn`, `handleSignUp(email, password, displayName?)`, `handleGoogleAuth`,
  `handleLogout`, `handleResetPassword`. Each resolves to `{ success: true, data }` or
  `{ success: false, code, message, error }` and never throws; show `message` to users.
- `src/hooks/useDB.ts`: Firestore helpers (`addData`, `getData`, `getCollection`, `deleteData`); each returns `{ success, data?, error? }`
- `src/hooks/useRealtimeDB.ts`: Realtime Database helpers with the same result shape; `subscribeToData` returns an unsubscribe function
- `src/hooks/useStorage.ts` (`uploadFile` with optional progress callback, `getFileURL`, `deleteFile`) and `src/hooks/useImageKit.ts` (`sendData`, `fetchPhotos`): file uploads
- `src/context/usercontext.tsx`: the signed-in user (`useUser()` → `{ user, loading, setUser }`)
- `src/lib/server/`: server-only code (ID token checks, ImageKit); `src/app/api/`: route handlers
- `firestore.rules`, `storage.rules`, `database.rules.json`: security rules; update them when you add collections or paths

## Conventions

- Use the hooks above instead of calling Firebase directly from components.
- Components that use hooks, context or browser APIs need `"use client"` at the top.
- Import from `src` with the `@/` alias, e.g. `@/components/ui/button`.
- Route handlers that act for a user call `getRequestUser(req)` from `@/lib/server/auth` and return 401 when it is null.
- Add a test next to new logic (`*.test.ts` / `*.test.tsx`, Vitest).
- Ready-made parts built on these hooks (auth card, uploads, live lists, waitlist and more): https://forgestack-parts.vercel.app.
  Add one with `npx shadcn@latest add https://forgestack-parts.vercel.app/r/<name>.json`.
