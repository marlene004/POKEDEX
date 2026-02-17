import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup", "/api/login", "/api/logout", "/favicon.ico"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public files and Next static assets
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/portraits")
  ) {
    return NextResponse.next();
  }

  const session = req.cookies.get("session")?.value;

  // If not logged in, redirect to /login
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // If already logged in and on /login, redirect to battle
  if (session && pathname === "/login") {
    const url = req.nextUrl.clone();
    url.pathname = "/pokemon-battle";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/(.*)"]
};
