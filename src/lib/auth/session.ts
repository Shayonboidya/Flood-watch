import { cookies } from "next/headers";
import type { SessionUser } from "@/types";
/** Server-side session read. MOCK: parses the demo cookie. Swap for auth.api.getSession() (Better Auth). */
export async function getSession(): Promise<SessionUser | null> {
  const raw = (await cookies()).get("demo_session")?.value;
  if (!raw) return null;
  try { return JSON.parse(decodeURIComponent(raw)) as SessionUser; } catch { return null; }
}
