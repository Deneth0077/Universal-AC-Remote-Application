import { NextResponse } from "next/server";

/**
 * Public-first proxy: all remote, device, brand, and dashboard routes
 * are accessible without mandatory login.
 */
export async function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/).*)",
  ],
};
