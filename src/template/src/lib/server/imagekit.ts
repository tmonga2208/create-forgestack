import "server-only";

/**
 * ImageKit calls that need the private key. This file is server-only: importing it from
 * a Client Component fails the build, so the key can never reach the browser.
 */

export function imageKitPrivateKey(): string | undefined {
  return process.env.IMAGEKIT_PRIVATE_KEY?.trim() || undefined;
}

function authHeader(privateKey: string) {
  return `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;
}

export type ImageKitResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

async function readImageKit<T>(response: Response): Promise<ImageKitResult<T>> {
  const body = (await response.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!response.ok) {
    return { ok: false, status: response.status, message: body?.message ?? `ImageKit answered ${response.status}.` };
  }
  return { ok: true, data: body as T };
}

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

export async function uploadToImageKit(
  privateKey: string,
  file: Blob,
  fileName: string,
  folder: string,
): Promise<ImageKitResult<ImageKitFile>> {
  const form = new FormData();
  form.append("file", file, fileName);
  form.append("fileName", fileName);
  form.append("folder", folder);
  form.append("useUniqueFileName", "true");

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: authHeader(privateKey) },
    body: form,
  });
  return readImageKit<ImageKitFile>(response);
}

export async function listImageKitFiles(privateKey: string, folder: string): Promise<ImageKitResult<ImageKitFile[]>> {
  const params = new URLSearchParams({ path: folder, fileType: "image", sort: "DESC_CREATED", limit: "100" });
  const response = await fetch(`https://api.imagekit.io/v1/files?${params}`, {
    headers: { Authorization: authHeader(privateKey) },
    cache: "no-store",
  });
  return readImageKit<ImageKitFile[]>(response);
}

/** Each user gets their own folder, so nobody can list or overwrite someone else's files. */
export function userFolder(uid: string) {
  return `/users/${uid}`;
}
