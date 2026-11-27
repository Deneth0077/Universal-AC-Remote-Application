import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { UserDevice } from "@/lib/db/models/UserDevice";
import { Automation } from "@/lib/db/models/Automation";
import { requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { updateDeviceSchema } from "@/lib/validations/device";
import { encryptSecret } from "@/lib/security/crypto";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
    }

    await connectDB();
    const device = await UserDevice.findOne({ _id: id, userId: session.userId })
      .populate("brandId", "name slug logo supportedProtocols verificationNote")
      .populate("modelId", "modelName modelNumber protocol supportedFeatures verified")
      .lean();

    if (!device) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    return NextResponse.json({ device });
  } catch (err) {
    return handleApiError(err);
  }
}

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
      return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
    }

    const body = await parseJsonBody(request);
    const parsed = updateDeviceSchema.parse(body);

    await connectDB();
    const device = await UserDevice.findOne({
      _id: id,
      userId: session.userId,
    }).select("+configuration.encryptedApiToken");

    if (!device) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    if (parsed.deviceName !== undefined) device.deviceName = parsed.deviceName;
    if (parsed.room !== undefined) device.room = parsed.room;
    if (parsed.isFavorite !== undefined) device.isFavorite = parsed.isFavorite;
    if (parsed.controlMethod !== undefined) {
      device.controlMethod = parsed.controlMethod;
    }

    if (parsed.configuration) {
      if (parsed.configuration.endpointUrl !== undefined) {
        device.configuration.endpointUrl = parsed.configuration.endpointUrl;
      }
      if (parsed.configuration.externalDeviceId !== undefined) {
        device.configuration.externalDeviceId =
          parsed.configuration.externalDeviceId;
      }
      if (parsed.configuration.irProtocolOverride !== undefined) {
        device.configuration.irProtocolOverride =
          parsed.configuration.irProtocolOverride;
      }
      if (parsed.configuration.apiToken) {
        device.configuration.encryptedApiToken = encryptSecret(
          parsed.configuration.apiToken
        );
      }
    }

    // Recompute honest connectionStatus
    if (device.controlMethod === "unconfigured") {
      device.connectionStatus = "not_configured";
    } else if (device.controlMethod === "android_ir_bridge") {
      device.connectionStatus = "bridge_required";
    } else if (device.controlMethod === "wifi_webhook") {
      device.connectionStatus = device.configuration.endpointUrl
        ? "connected"
        : "not_configured";
    } else {
      device.connectionStatus =
        device.configuration.externalDeviceId &&
        device.configuration.encryptedApiToken
          ? "connected"
          : "not_configured";
    }

    await device.save();

    const populated = await UserDevice.findById(device._id)
      .populate("brandId", "name slug logo supportedProtocols verificationNote")
      .populate("modelId", "modelName modelNumber protocol supportedFeatures verified")
      .lean();

    return NextResponse.json({ device: populated });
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
      return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
    }

    await connectDB();
    const deleted = await UserDevice.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    await Automation.deleteMany({ deviceId: deleted._id, userId: session.userId });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

