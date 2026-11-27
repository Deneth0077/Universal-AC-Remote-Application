import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Automation } from "@/lib/db/models/Automation";
import { requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const session = await requireSession();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid automation ID" }, { status: 400 });
    }

    const body = await parseJsonBody<{ enabled?: boolean; automationName?: string }>(
      request
    );

    await connectDB();
    const automation = await Automation.findOne({
      _id: id,
      userId: session.userId,
    });

    if (!automation) {
      return NextResponse.json({ error: "Automation not found" }, { status: 404 });
    }

    if (typeof body.enabled === "boolean") automation.enabled = body.enabled;
    if (typeof body.automationName === "string" && body.automationName.trim().length >= 2) {
      automation.automationName = body.automationName.trim();
    }

    await automation.save();
    return NextResponse.json({ automation });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const session = await requireSession();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid automation ID" }, { status: 400 });
    }

    await connectDB();
    const deleted = await Automation.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Automation not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

