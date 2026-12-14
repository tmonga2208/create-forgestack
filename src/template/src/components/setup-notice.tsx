import { isFirebaseConfigured, missingFirebaseEnv } from "../lib/env";

/** Tells the developer which Firebase values are missing. Renders nothing once they're set. */
export function SetupNotice() {
  if (isFirebaseConfigured) return null;
  return (
    <div role="status" className="border-b border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-sm">
      Firebase isn&apos;t configured yet. Add{" "}
      <code className="font-mono text-xs">{missingFirebaseEnv().join(", ")}</code> to <code>.env.local</code>, then
      restart the dev server.
    </div>
  );
}
