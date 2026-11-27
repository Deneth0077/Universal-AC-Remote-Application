import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { UserDevice } from "@/lib/db/models/UserDevice";
import { ACBrand } from "@/lib/db/models/ACBrand";
import { ACModel } from "@/lib/db/models/ACModel";
import { requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { createDeviceSchema } from "@/lib/validations/device";
import { encryptSecret } from "@/lib/security/crypto";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";
import type { ConnectionStatus, ControlMethod } from "@/types/ac";

function computeInitialStatus(
  method: ControlMethod,
  endpointUrl?: string,
  externalDeviceId?: string,
  apiToken?: string
): ConnectionStatus {
  if (method === "unconfigured") return "not_configured";
  if (method === "android_ir_bridge") return "bridge_required";
  if (method === "wifi_webhook") {
    return endpointUrl ? "connected" : "not_configured";
  }
  if (method === "wifi_smartthings" || method === "wifi_sensibo") {
    return externalDeviceId && apiToken ? "connected" : "not_configured";
  }
  return "not_configured";
}

export async function GET() {
  try {
    const session = await requireSession();
    await connectDB();

    const devices = await UserDevice.find({ userId: session.userId })
      .populate("brandId", "name slug logo supportedProtocols verificationNote")
      .populate("modelId", "modelName modelNumber protocol supportedFeatures verified")
      .sort({ isFavorite: -1, lastControlledAt: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ devices });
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
    const parsed = createDeviceSchema.parse(body);

    if (
      !mongoose.Types.ObjectId.isValid(parsed.brandId) ||
      !mongoose.Types.ObjectId.isValid(parsed.modelId)
    ) {
      return NextResponse.json({ error: "Invalid brand or model ID" }, { status: 400 });
    }

    await connectDB();

    const [brand, model] = await Promise.all([
      ACBrand.findById(parsed.brandId),
      ACModel.findById(parsed.modelId),
    ]);

    if (!brand || !model || model.brandId.toString() !== brand._id.toString()) {
      return NextResponse.json(
        { error: "Selected AC brand or model does not exist" },
        { status: 404 }
      );
    }

    const config = parsed.configuration || {};
    const encryptedApiToken = config.apiToken
      ? encryptSecret(config.apiToken)
      : "";

    const connectionStatus = computeInitialStatus(
      parsed.controlMethod,
      config.endpointUrl,
      config.externalDeviceId,
      config.apiToken
    );

    const defaultMode = model.supportedFeatures.modes.includes("cool")
      ? "cool"
      : model.supportedFeatures.modes[0] || "auto";

    const device = await UserDevice.create({
      userId: session.userId,
      brandId: brand._id,
      modelId: model._id,
      deviceName: parsed.deviceName,
      room: parsed.room || "Living Room",
      controlMethod: parsed.controlMethod,
      connectionStatus,
      configuration: {
        endpointUrl: config.endpointUrl || "",
        externalDeviceId: config.externalDeviceId || "",
        encryptedApiToken,
        irProtocolOverride: config.irProtocolOverride || "",
      },
      currentState: {
        power: false,
        temperatureC: Math.min(
          Math.max(24, model.supportedFeatures.minTempC),
          model.supportedFeatures.maxTempC
        ),
        mode: defaultMode,
        fanSpeed: "auto",
        swing: "off",
        sleep: false,
        turbo: false,
        timerMinutes: null,
      },
      isFavorite: Boolean(parsed.isFavorite),
    });

    const populated = await UserDevice.findById(device._id)
      .populate("brandId", "name slug logo supportedProtocols verificationNote")
      .populate("modelId", "modelName modelNumber protocol supportedFeatures verified")
      .lean();

    return NextResponse.json({ device: populated }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

