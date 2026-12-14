"use client";

import { ImageKitProvider } from "@imagekit/next";
import type { PropsWithChildren } from "react";

import { imageKitUrlEndpoint } from "../lib/env";

/** Provides the ImageKit URL endpoint to <Image> from @imagekit/next. Renders children alone when it isn't set. */
export function ImageProvider({ children }: PropsWithChildren) {
  const urlEndpoint = imageKitUrlEndpoint(process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT);
  if (!urlEndpoint) return <>{children}</>;
  return <ImageKitProvider urlEndpoint={urlEndpoint}>{children}</ImageKitProvider>;
}
