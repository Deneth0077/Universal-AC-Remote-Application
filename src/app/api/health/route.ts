import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database unavailable",
      },
      { status: 503 }
    );
  }
}

