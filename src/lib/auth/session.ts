import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { SessionUser } from "@/types";

/** Server-side session read using Better Auth. */
export async function getSession(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: ((session.user as any).role === "admin" ? "ADMIN" : "USER"), // Map to Role type
  };
}
