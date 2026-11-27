import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { sanitizeInput } from "@/lib/security/sanitize";

export async function parseJsonBody<T = Record<string, unknown>>(
  request: Request
): Promise<T> {
  const raw = await request.json();
  return sanitizeInput(raw) as T;
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: err.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (err.message.includes("MONGODB_URI")) {
      return NextResponse.json(
        { error: "Database is not configured. Set MONGODB_URI in environment variables." },
        { status: 503 }
      );
    }
    if (process.env.NODE_ENV !== "production") {
      console.error("[API Error]", err);
    }
  }

  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

