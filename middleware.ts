import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifySession } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const session = await verifySession(req.cookies.get(COOKIE)?.value);
  const path = req.nextUrl.pathname;
  const go = (to: string) => NextResponse.redirect(new URL(to, req.url));

  if (path === "/login") return session ? go("/dashboard") : NextResponse.next();
  if (!session) return go("/login");
  return NextResponse.next();
}

export const config = { matcher: ["/login", "/dashboard/:path*", "/earnings/:path*", "/campaigns/:path*", "/schedule/:path*", "/profile/:path*", "/account/:path*"] };
