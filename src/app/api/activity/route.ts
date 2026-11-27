import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { ActivityLog } from "@/lib/db/models/ActivityLog";
import { requireSession } from "@/lib/auth/session";
import { handleApiError } from "@/lib/api/helpers";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get("deviceId");
    const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

    await connectDB();

    const filter: Record<string, unknown> = { userId: session.userId };
    if (deviceId && mongoose.Types.ObjectId.isValid(deviceId)) {
      filter.deviceId = deviceId;
    }

    const logs = await ActivityLog.find(filter)
      .populate("deviceId", "deviceName room controlMethod")
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ logs });
  } catch (err) {
    return handleApiError(err);
  }
}

