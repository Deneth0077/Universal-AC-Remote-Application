import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { UserDevice } from "@/lib/db/models/UserDevice";
import { ActivityLog } from "@/lib/db/models/ActivityLog";
import { requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { commandSchema } from "@/lib/validations/device";
import { executeWifiControl } from "@/lib/integrations/wifi-adapters";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";
import type { ACModelFeatures, ExecutionStatus } from "@/types/ac";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const session = await requireSession();
    const rate = checkRateLimit(`cmd:${session.userId}`, 120, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Command rate limit exceeded. Slow down slightly." },
        { status: 429 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
    }

    const body = await parseJsonBody(request);
    const parsed = commandSchema.parse(body);

    await connectDB();

    const device = await UserDevice.findOne({
      _id: id,
      userId: session.userId,
    })
      .select("+configuration.encryptedApiToken")
      .populate("modelId", "modelName modelNumber protocol supportedFeatures");

    if (!device) {
      return NextResponse.json({ error: "Device not found" }, { status: 404 });
    }

    const modelDoc = device.modelId as unknown as {
      protocol: string;
      supportedFeatures: ACModelFeatures;
    };
    const features = modelDoc?.supportedFeatures;

    // Validate against model capabilities
    if (features) {
      if (
        parsed.type === "temperature" &&
        (parsed.fullState.temperatureC < features.minTempC ||
          parsed.fullState.temperatureC > features.maxTempC)
      ) {
        return NextResponse.json(
          {
            error: `Temperature must be between ${features.minTempC}°C and ${features.maxTempC}°C for this model.`,
          },
          { status: 400 }
        );
      }
      if (
        parsed.type === "mode" &&
        !features.modes.includes(parsed.fullState.mode)
      ) {
        return NextResponse.json(
          { error: `Mode '${parsed.fullState.mode}' is not supported by this AC model.` },
          { status: 400 }
        );
      }
      if (parsed.type === "turbo" && !features.turbo) {
        return NextResponse.json(
          { error: "Turbo mode is not supported by this AC model." },
          { status: 400 }
        );
      }
      if (parsed.type === "swing" && !features.swing) {
        return NextResponse.json(
          { error: "Swing control is not supported by this AC model." },
          { status: 400 }
        );
      }
    }

    let ok = false;
    let executionStatus: ExecutionStatus = "not_configured";
    let message = "";

    if (device.controlMethod === "android_ir_bridge") {
      if (parsed.clientBridgeResult?.executed) {
        ok = true;
        executionStatus = "dispatched";
        message =
          parsed.clientBridgeResult.reason ||
          "IR command transmitted via Android IR Bridge.";
      } else {
        ok = false;
        executionStatus = "unsupported_hardware";
        message =
          parsed.clientBridgeResult?.reason ||
          "Browser cannot access built-in IR hardware. Run inside the native Android IR wrapper or configure a Wi-Fi bridge.";
      }
    } else {
      const result = await executeWifiControl(
        {
          controlMethod: device.controlMethod,
          endpointUrl: device.configuration.endpointUrl,
          externalDeviceId: device.configuration.externalDeviceId,
          encryptedApiToken: device.configuration.encryptedApiToken,
          protocol:
            device.configuration.irProtocolOverride || modelDoc?.protocol,
        },
        {
          type: parsed.type,
          value: parsed.value,
          fullState: parsed.fullState,
        }
      );
      ok = result.ok;
      executionStatus = result.executionStatus;
      message = result.message;
    }

    // Only update persisted AC state when the command actually dispatched
    if (ok) {
      device.currentState = parsed.fullState;
      device.lastControlledAt = new Date();
      device.connectionStatus = "connected";
      await device.save();
    } else if (executionStatus === "failed") {
      device.connectionStatus = "error";
      await device.save();
    }

    await ActivityLog.create({
      userId: session.userId,
      deviceId: device._id,
      action: `${parsed.type}:${String(parsed.value)}`,
      command: {
        type: parsed.type,
        value: parsed.value,
        temperatureC: parsed.fullState.temperatureC,
        mode: parsed.fullState.mode,
        power: parsed.fullState.power,
      },
      executionStatus,
      details: message,
    });

    if (!ok) {
      const status =
        executionStatus === "unsupported_hardware" ||
        executionStatus === "not_configured"
          ? 422
          : 502;
      return NextResponse.json(
        { ok: false, executionStatus, error: message },
        { status }
      );
    }

    return NextResponse.json({
      ok: true,
      executionStatus,
      message,
      state: device.currentState,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

