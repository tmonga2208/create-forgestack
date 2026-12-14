import { getRequestUser } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/http";
import { imageKitPrivateKey, uploadToImageKit, userFolder } from "@/lib/server/imagekit";
import { checkImageUpload, safeFileName } from "@/lib/upload-rules";

/**
 * POST /api/upload — uploads one image to ImageKit for the signed-in user.
 * Send multipart form data with a `file` field and `Authorization: Bearer <Firebase ID token>`.
 * Files land in /users/<uid> and must pass the rules in src/lib/upload-rules.ts.
 */
export async function POST(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return fail(401, "Sign in to upload images.");

  const privateKey = imageKitPrivateKey();
  if (!privateKey) return fail(503, "Image uploads aren't set up. Add IMAGEKIT_PRIVATE_KEY to the server environment.");

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof Blob)) return fail(400, "Attach an image in the `file` field.");

  const check = checkImageUpload(file);
  if (!check.ok) return fail(check.status, check.message);

  const name = safeFileName(file instanceof File ? file.name : undefined);
  try {
    const result = await uploadToImageKit(privateKey, file, name, userFolder(user.uid));
    if (!result.ok) {
      console.error("[upload] ImageKit refused the upload:", result.status, result.message);
      return fail(502, "The image service refused the upload. Please try again.");
    }
    return ok(result.data, 201);
  } catch (error) {
    console.error("[upload] ImageKit request failed:", error);
    return fail(502, "Couldn't reach the image service. Please try again.");
  }
}
