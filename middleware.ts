import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const publicPaths = new Set(["/login"]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;

  if (pathname === "/") {
    if (session) {
      return NextResponse.redirect(new URL("/seleccion", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (publicPaths.has(pathname)) {
    if (session && pathname === "/login") {
      return NextResponse.redirect(new URL("/seleccion", request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("from", pathname);
    return NextResponse.redirect(login);
  }

  if (pathname === "/seleccion") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/panel/cocina")) {
    if (session.panel !== "cocina") {
      return NextResponse.redirect(new URL("/seleccion", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/panel/encargado")) {
    if (session.panel !== "encargado") {
      return NextResponse.redirect(new URL("/seleccion", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/seleccion",
    "/panel/:path*",
  ],
};
