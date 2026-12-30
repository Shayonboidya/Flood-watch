import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { SessionUser } from "@/types";

/** Server-side session read using Better Auth. */
export async function getSession(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return null;

  const user = session.user as typeof session.user & {
    role?: unknown;
    image?: string | null;
    emailVerified?: boolean;
    createdAt?: string | number | Date;
    district?: string;
    upazila?: string;
  };

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: (user.role === "admin" ? "ADMIN" : "USER"), // Map to Role type
    image: user.image ?? null,
    emailVerified: user.emailVerified ?? false,
    createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined,
    district: user.district ?? "",
    upazila: user.upazila ?? "",
  };
}
