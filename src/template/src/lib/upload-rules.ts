/** Rules for image uploads, shared by the browser (early feedback) and the server (enforced). */

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"] as const;

/** 4 MB keeps uploads under the 4.5 MB request limit of serverless hosts such as Vercel. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export type UploadCheck = { ok: true } | { ok: false; status: 413 | 415; message: string };

export function checkImageUpload(file: { type: string; size: number }): UploadCheck {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, status: 415, message: "Upload a JPEG, PNG, WebP, GIF or AVIF image." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 413, message: "Images can be 4 MB at most." };
  }
  return { ok: true };
}

/** A safe file name for storage: letters, numbers, dot, dash and underscore only. */
export function safeFileName(name: string | undefined, fallback = "upload"): string {
  const cleaned = (name ?? "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^[._]+/, "")
    .slice(0, 100);
  return cleaned || fallback;
}
