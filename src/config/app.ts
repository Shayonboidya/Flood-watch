// Server-side or public, non-secret config only. Never put secrets in NEXT_PUBLIC_*.
export const appConfig = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  authMode: (process.env.NEXT_PUBLIC_AUTH_MODE ?? "mock") as "mock" | "better-auth",
};
