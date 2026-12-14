"use client";

import { useCallback } from "react";

import { auth } from "../lib/firebase";
import { checkImageUpload } from "../lib/upload-rules";

/**
 * Uploads and lists images through this app's own API routes (/api/upload, /api/images),
 * which hold the ImageKit private key on the server. The browser never sees the key.
 * Both calls need a signed-in user and resolve to `{ success, data?, error? }`.
 */

export type ImageKitFile = {
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl?: string;
  filePath?: string;
  width?: number;
  height?: number;
  size?: number;
};

export type ImageKitResult<T> = { success: true; data: T } | { success: false; error: Error };

async function authorisedFetch<T>(input: string, init: RequestInit = {}): Promise<ImageKitResult<T>> {
  const user = auth.currentUser;
  if (!user) return { success: false, error: new Error("Sign in to use image uploads.") };

  try {
    const token = await user.getIdToken();
    const response = await fetch(input, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
    });
    const body = (await response.json().catch(() => null)) as
      { success: true; data: T } | { success: false; error: string } | null;
    if (!response.ok || !body?.success) {
      const message = body && !body.success ? body.error : `Request failed (${response.status}).`;
      return { success: false, error: new Error(message) };
    }
    return { success: true, data: body.data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error : new Error(String(error)) };
  }
}

const useImageKit = () => {
  const sendData = useCallback(async (file: File): Promise<ImageKitResult<ImageKitFile>> => {
    const check = checkImageUpload(file);
    if (!check.ok) return { success: false, error: new Error(check.message) };

    const form = new FormData();
    form.append("file", file);
    return authorisedFetch<ImageKitFile>("/api/upload", { method: "POST", body: form });
  }, []);

  const fetchPhotos = useCallback(() => authorisedFetch<ImageKitFile[]>("/api/images"), []);

  return { sendData, fetchPhotos };
};

export default useImageKit;
