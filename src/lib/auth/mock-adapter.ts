"use client";
import type { AuthAdapter } from "./types";
import type { SessionUser } from "@/types";
/**
 * MOCK AUTH, DEVELOPMENT ONLY. NOT SECURE. Any password is accepted and the role is stored in a
 * plain, forgeable cookie. Replace with a Better Auth adapter before any real use.
 * Demo: admin@demo.local => ADMIN, anything else => USER. Public sign-up always creates USER.
 */
const set = (u: SessionUser) => { document.cookie = `demo_session=${encodeURIComponent(JSON.stringify(u))}; path=/; SameSite=Lax`; return u; };
export const mockAuth: AuthAdapter = {
  async signIn(email) {
    await new Promise((r) => setTimeout(r, 400));
    return set({ id: "demo-" + email, name: email.split("@")[0], email, role: email === "admin@demo.local" ? "ADMIN" : "USER" });
  },
  async signUp(name, email) { await new Promise((r) => setTimeout(r, 400)); return set({ id: "demo-" + email, name, email, role: "USER" }); },
  async signOut() { document.cookie = "demo_session=; path=/; max-age=0"; },
  async requestPasswordReset() { await new Promise((r) => setTimeout(r, 400)); },
};
