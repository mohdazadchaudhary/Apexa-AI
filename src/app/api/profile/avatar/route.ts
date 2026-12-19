import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { upsertProfile } from "@/lib/supabase/repositories/platform";
import { uploadAvatar } from "@/lib/supabase/storage";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** Identify the image type by magic bytes - the extension is not trusted. */
function detectImage(buffer: Uint8Array): { extension: string; contentType: string } | null {
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { extension: "png", contentType: "image/png" };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", contentType: "image/jpeg" };
  }
  if (
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
  ) {
    return { extension: "webp", contentType: "image/webp" };
  }
  return null;
}

/** POST /api/profile/avatar - upload a profile photo (PNG/JPEG/WebP, max 2 MB). */
export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const form = await request.formData();
    const file = form.get("avatar");
    if (!(file instanceof File)) return apiError("INVALID_INPUT", "Attach an image.");

    const buffer = new Uint8Array(await file.arrayBuffer());
    if (buffer.byteLength > MAX_AVATAR_BYTES) {
      return apiError("FILE_TOO_LARGE", "Max avatar size is 2 MB.");
    }
    const image = detectImage(buffer);
    if (!image) return apiError("UNSUPPORTED_FILE", "Use a PNG, JPEG or WebP image.");

    const avatarUrl = await uploadAvatar(session.supabase, {
      userId: session.user.id,
      buffer,
      contentType: image.contentType,
      extension: image.extension,
    });
    await upsertProfile(session.supabase, { userId: session.user.id, avatarUrl });

    return Response.json({ avatarUrl });
  } catch (error) {
    return toApiError(error);
  }
}
