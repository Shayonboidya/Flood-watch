# Smart Coastal Flood Monitoring and Early Warning System (frontend)
Educational IoT prototype. Not an official flood forecast or emergency warning.

## Run
npm install && cp .env.example .env.local && npm run dev
Demo logins (MOCK auth, not secure): admin@demo.local = ADMIN, any other email = USER; any password of 8+ chars.

## Architecture
- src/services/data-provider.ts: the interface the UI uses. mock-provider.ts holds all DEMO data. Add an API provider and switch it in services/index.ts.
- src/lib/auth/: AuthAdapter contract (types.ts) and a mock adapter. Better Auth is NOT integrated yet. Write better-auth-adapter.ts against the official docs and update session.ts and proxy.ts.
- Role checks: src/proxy.ts (coarse) plus server-side checks in (admin)/admin/layout.tsx. Every future API route must enforce roles itself.
- Risk level comes from the provider (the backend decides). The browser does not calculate it.

## Still mocked / not built
See the phase report in the chat.
