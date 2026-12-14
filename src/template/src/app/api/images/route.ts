import { getRequestUser } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/http";
import { imageKitPrivateKey, listImageKitFiles, userFolder } from "@/lib/server/imagekit";

/** GET /api/images — lists the signed-in user's images (newest first, up to 100). */
export async function GET(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return fail(401, "Sign in to see your images.");

  const privateKey = imageKitPrivateKey();
  if (!privateKey) return fail(503, "Image uploads aren't set up. Add IMAGEKIT_PRIVATE_KEY to the server environment.");

  try {
    const result = await listImageKitFiles(privateKey, userFolder(user.uid));
    if (!result.ok) {
      console.error("[images] ImageKit refused the request:", result.status, result.message);
      return fail(502, "Couldn't load your images. Please try again.");
    }
    return ok(result.data);
  } catch (error) {
    console.error("[images] ImageKit request failed:", error);
    return fail(502, "Couldn't reach the image service. Please try again.");
  }
}
