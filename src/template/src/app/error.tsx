"use client";

import { useEffect } from "react";

import { Button } from "../components/ui/button";

/** Shown when a page throws. Next.js passes `reset` to try rendering the page again. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Send this to your error tracker (Sentry, LogRocket, ...) in production.
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">Please try again. If it keeps happening, contact support.</p>
      {error.digest && <p className="font-mono text-xs text-muted-foreground">Reference: {error.digest}</p>}
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
