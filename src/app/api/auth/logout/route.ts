import { NextResponse } from "next/server";
import { clearSessionCookie, verifyCsrfOrigin } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}

