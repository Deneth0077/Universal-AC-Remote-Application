import type { ACCommandPayload, ControlMethod, ExecutionStatus } from "@/types/ac";
import { decryptSecret } from "@/lib/security/crypto";

export interface WifiAdapterResult {
  ok: boolean;
  executionStatus: ExecutionStatus;
  message: string;
  externalResponseCode?: number;
}

export interface WifiDeviceContext {
  controlMethod: ControlMethod;
  endpointUrl?: string;
  externalDeviceId?: string;
  encryptedApiToken?: string;
  protocol?: string;
}

/**
 * Dispatches a real command to a configured Wi-Fi AC integration.
 * Never simulates success when credentials or endpoints are missing.
 */
export async function executeWifiControl(
  device: WifiDeviceContext,
  command: ACCommandPayload
): Promise<WifiAdapterResult> {
  if (device.controlMethod === "unconfigured") {
    return {
      ok: false,
      executionStatus: "not_configured",
      message:
        "No control method is configured for this AC. Configure a Wi-Fi integration or use the native Android IR bridge.",
    };
  }

  if (device.controlMethod === "android_ir_bridge") {
    return {
      ok: false,
      executionStatus: "unsupported_hardware",
      message:
        "This device uses the Android IR Bridge. IR commands must be transmitted from a supported Android device with the native IR bridge.",
    };
  }

  let apiToken = "";
  if (device.encryptedApiToken) {
    try {
      apiToken = decryptSecret(device.encryptedApiToken);
    } catch {
      return {
        ok: false,
        executionStatus: "failed",
        message: "Failed to decrypt stored integration token. Re-save your device credentials.",
      };
    }
  }

  if (device.controlMethod === "wifi_smartthings") {
    return executeSmartThingsCommand(device.externalDeviceId, apiToken, command);
  }

  if (device.controlMethod === "wifi_sensibo") {
    return executeSensiboCommand(device.externalDeviceId, apiToken, command);
  }

  if (device.controlMethod === "wifi_webhook") {
    return executeWebhookCommand(device.endpointUrl, apiToken, device.protocol, command);
  }

  return {
    ok: false,
    executionStatus: "not_configured",
    message: "Unsupported control method selected.",
  };
}

async function executeSmartThingsCommand(
  deviceId: string | undefined,
  token: string,
  command: ACCommandPayload
): Promise<WifiAdapterResult> {
  if (!deviceId || !token) {
    return {
      ok: false,
      executionStatus: "not_configured",
      message:
        "SmartThings integration requires both an External Device ID and a Personal Access Token.",
    };
  }

  const baseUrl = process.env.SMARTTHINGS_API_BASE || "https://api.smartthings.com/v1";
  const stCommands: Array<{
    component: string;
    capability: string;
    command: string;
    arguments?: unknown[];
  }> = [];

  if (command.type === "power") {
    stCommands.push({
      component: "main",
      capability: "switch",
      command: command.fullState.power ? "on" : "off",
    });
  } else if (command.type === "temperature") {
    stCommands.push({
      component: "main",
      capability: "thermostatCoolingSetpoint",
      command: "setCoolingSetpoint",
      arguments: [command.fullState.temperatureC],
    });
  } else if (command.type === "mode") {
    stCommands.push({
      component: "main",
      capability: "airConditionerMode",
      command: "setAirConditionerMode",
      arguments: [command.fullState.mode],
    });
  } else if (command.type === "fanSpeed") {
    stCommands.push({
      component: "main",
      capability: "airConditionerFanMode",
      command: "setFanMode",
      arguments: [command.fullState.fanSpeed],
    });
  } else {
    // Fallback: sync switch + temperature + mode
    stCommands.push({
      component: "main",
      capability: "switch",
      command: command.fullState.power ? "on" : "off",
    });
  }

  try {
    const res = await fetch(`${baseUrl}/devices/${encodeURIComponent(deviceId)}/commands`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ commands: stCommands }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        executionStatus: "failed",
        externalResponseCode: res.status,
        message: `SmartThings API returned ${res.status}: ${errText.slice(0, 140) || res.statusText}`,
      };
    }

    return {
      ok: true,
      executionStatus: "dispatched",
      externalResponseCode: res.status,
      message: "Command dispatched to SmartThings Cloud.",
    };
  } catch (err) {
    return {
      ok: false,
      executionStatus: "failed",
      message:
        err instanceof Error
          ? `SmartThings connection error: ${err.message}`
          : "SmartThings connection error.",
    };
  }
}

async function executeSensiboCommand(
  podId: string | undefined,
  apiKey: string,
  command: ACCommandPayload
): Promise<WifiAdapterResult> {
  if (!podId || !apiKey) {
    return {
      ok: false,
      executionStatus: "not_configured",
      message: "Sensibo integration requires both a Pod ID and an API Key.",
    };
  }

  const baseUrl = process.env.SENSIBO_API_BASE || "https://home.sensibo.com/api/v2";
  const acStatePayload = {
    acState: {
      on: command.fullState.power,
      targetTemperature: command.fullState.temperatureC,
      temperatureUnit: "C",
      mode: command.fullState.mode,
      fanLevel: command.fullState.fanSpeed === "turbo" ? "strong" : command.fullState.fanSpeed,
      swing: command.fullState.swing === "off" ? "stopped" : "rangeFull",
    },
  };

  try {
    const res = await fetch(
      `${baseUrl}/pods/${encodeURIComponent(podId)}/acStates?apiKey=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(acStatePayload),
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        executionStatus: "failed",
        externalResponseCode: res.status,
        message: `Sensibo API returned ${res.status} (${res.statusText}).`,
      };
    }

    return {
      ok: true,
      executionStatus: "dispatched",
      externalResponseCode: res.status,
      message: "Command dispatched to Sensibo Cloud.",
    };
  } catch (err) {
    return {
      ok: false,
      executionStatus: "failed",
      message:
        err instanceof Error
          ? `Sensibo connection error: ${err.message}`
          : "Sensibo connection error.",
    };
  }
}

async function executeWebhookCommand(
  endpointUrl: string | undefined,
  bearerToken: string,
  protocol: string | undefined,
  command: ACCommandPayload
): Promise<WifiAdapterResult> {
  if (!endpointUrl) {
    return {
      ok: false,
      executionStatus: "not_configured",
      message: "Wi-Fi HTTP Bridge requires a valid Endpoint URL.",
    };
  }

  try {
    const parsed = new URL(endpointUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return {
        ok: false,
        executionStatus: "failed",
        message: "Webhook URL must use http:// or https://.",
      };
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (bearerToken) {
      headers["Authorization"] = `Bearer ${bearerToken}`;
    }

    const res = await fetch(endpointUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        source: "universal-ac-remote",
        protocol: protocol || "GENERIC",
        command: command.type,
        value: command.value,
        state: command.fullState,
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return {
        ok: false,
        executionStatus: "failed",
        externalResponseCode: res.status,
        message: `HTTP Bridge returned ${res.status} (${res.statusText}).`,
      };
    }

    return {
      ok: true,
      executionStatus: "dispatched",
      externalResponseCode: res.status,
      message: "Command dispatched to Wi-Fi HTTP Bridge.",
    };
  } catch (err) {
    return {
      ok: false,
      executionStatus: "failed",
      message:
        err instanceof Error
          ? `HTTP Bridge unreachable: ${err.message}`
          : "HTTP Bridge unreachable.",
    };
  }
}

