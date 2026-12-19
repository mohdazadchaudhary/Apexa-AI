import { z } from "zod";

import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { getProfile, upsertProfile } from "@/lib/supabase/repositories/platform";

const urlField = z.union([z.literal(""), z.string().max(300).url()]).optional();

const ProfileUpdateSchema = z
  .object({
    fullName: z.string().min(1).max(120).optional(),
    headline: z.string().max(160).optional(),
    phone: z.string().max(30).optional(),
    location: z.string().max(120).optional(),
    linkedinUrl: urlField,
    githubUrl: urlField,
    stackoverflowUrl: urlField,
    instagramUrl: urlField,
    xUrl: urlField,
    websiteUrl: urlField,
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update." });

/** GET /api/profile - the signed-in user's profile. */
export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");
    const profile = await getProfile(session.supabase, session.user.id);
    return Response.json({
      userId: session.user.id,
      email: session.user.email ?? null,
      fullName: profile?.full_name ?? null,
      role: profile?.role ?? "user",
      avatarUrl: profile?.avatar_url ?? null,
      headline: profile?.headline ?? null,
      phone: profile?.phone ?? null,
      location: profile?.location ?? null,
      linkedinUrl: profile?.linkedin_url ?? null,
      githubUrl: profile?.github_url ?? null,
      stackoverflowUrl: profile?.stackoverflow_url ?? null,
      instagramUrl: profile?.instagram_url ?? null,
      xUrl: profile?.x_url ?? null,
      websiteUrl: profile?.website_url ?? null,
    });
  } catch (error) {
    return toApiError(error);
  }
}

/** PUT /api/profile - update profile fields (role is never accepted here). */
export async function PUT(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const input = ProfileUpdateSchema.parse(await request.json());
    const profile = await upsertProfile(session.supabase, {
      userId: session.user.id,
      ...(input.fullName !== undefined ? { fullName: input.fullName.trim() } : {}),
      ...(input.headline !== undefined ? { headline: input.headline.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.location !== undefined ? { location: input.location.trim() } : {}),
      ...(input.linkedinUrl !== undefined ? { linkedinUrl: input.linkedinUrl.trim() } : {}),
      ...(input.githubUrl !== undefined ? { githubUrl: input.githubUrl.trim() } : {}),
      ...(input.stackoverflowUrl !== undefined
        ? { stackoverflowUrl: input.stackoverflowUrl.trim() }
        : {}),
      ...(input.instagramUrl !== undefined ? { instagramUrl: input.instagramUrl.trim() } : {}),
      ...(input.xUrl !== undefined ? { xUrl: input.xUrl.trim() } : {}),
      ...(input.websiteUrl !== undefined ? { websiteUrl: input.websiteUrl.trim() } : {}),
    });

    return Response.json({ fullName: profile.full_name, role: profile.role });
  } catch (error) {
    return toApiError(error);
  }
}
