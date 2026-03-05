import NextAuth from "next-auth";
import authConfig from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as { role?: string } | undefined)?.role;
  const pathname = nextUrl.pathname;

  // Public routes
  if (
    pathname === "/" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/register") ||
    pathname.startsWith("/api/tracking") ||
    pathname.startsWith("/api/ecpay/callback") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  // Auth pages - redirect if already logged in
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (isLoggedIn) {
      const redirectPath = getRedirectPath(role);
      return NextResponse.redirect(new URL(redirectPath, nextUrl));
    }
    return NextResponse.next();
  }

  // Protected routes - require login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Role-based route protection
  if (pathname.startsWith("/vendor") && role !== "vendor") {
    return NextResponse.redirect(new URL(getRedirectPath(role), nextUrl));
  }
  if (pathname.startsWith("/kol") && role !== "kol") {
    return NextResponse.redirect(new URL(getRedirectPath(role), nextUrl));
  }
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(getRedirectPath(role), nextUrl));
  }

  return NextResponse.next();
});

function getRedirectPath(role?: string): string {
  switch (role) {
    case "vendor":
      return "/vendor";
    case "kol":
      return "/kol/marketplace";
    case "admin":
      return "/admin";
    default:
      return "/login";
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
