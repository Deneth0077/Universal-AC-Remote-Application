import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Automation } from "@/lib/db/models/Automation";
import { UserDevice } from "@/lib/db/models/UserDevice";
import { requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { automationSchema } from "@/lib/validations/device";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";

export async function GET() {
  try {
    const session = await requireSession();
    await connectDB();

    const automations = await Automation.find({ userId: session.userId })
      .populate("deviceId", "deviceName room controlMethod")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ automations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const session = await requireSession();
    const body = await parseJsonBody(request);
    const parsed = automationSchema.parse(body);

    if (!mongoose.Types.ObjectId.isValid(parsed.deviceId)) {
      return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
    }

    await connectDB();

    const device = await UserDevice.findOne({
      _id: parsed.deviceId,
      userId: session.userId,
    });
    if (!device) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    const automation = await Automation.create({
      userId: session.userId,
      deviceId: device._id,
      automationName: parsed.automationName,
      schedule: parsed.schedule,
      actions: parsed.actions,
      enabled: parsed.enabled,
    });

    const populated = await Automation.findById(automation._id)
      .populate("deviceId", "deviceName room controlMethod")
      .lean();

    return NextResponse.json({ automation: populated }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

