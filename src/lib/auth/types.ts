import type { SessionUser } from "@/types";
/** Contract the UI depends on. Implement with Better Auth later (see mock-adapter for the shape). */
export interface AuthAdapter {
  signIn(email: string, password: string): Promise<SessionUser>;
  signUp(name: string, email: string, password: string): Promise<SessionUser>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
}
export const homeFor = (role: SessionUser["role"]) => (role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
