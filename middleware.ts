import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = ["/ask", "/profile", "/notifications"];
const adminPrefixes = ["/admin"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("devqa_token")?.value;
  const pathname = request.nextUrl.pathname;

  const needsAuth = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  const needsAdmin = adminPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (!needsAuth && !needsAdmin) {
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/ask/:path*", "/profile/:path*", "/notifications/:path*", "/admin/:path*"],
};
