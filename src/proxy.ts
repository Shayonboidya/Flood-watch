import { NextResponse, type NextRequest } from "next/server";
// Coarse route guard (MOCK session cookie). Layouts also re-check roles on the server; API routes must too.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  let role: string | undefined;
  try { role = JSON.parse(decodeURIComponent(req.cookies.get("demo_session")?.value ?? "null"))?.role; } catch {}
  if (!role) return NextResponse.redirect(new URL("/login", req.url));
  if (pathname.startsWith("/admin") && role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*", "/dashboard/:path*"] };
