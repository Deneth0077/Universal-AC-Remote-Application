export type ACMode = "cool" | "heat" | "dry" | "fan" | "auto";
export type FanSpeed = "auto" | "low" | "medium" | "high" | "turbo";
export type SwingMode = "off" | "vertical" | "horizontal" | "both";
export type ControlMethod =
  | "android_ir_bridge"
  | "wifi_smartthings"
  | "wifi_sensibo"
  | "wifi_webhook"
  | "unconfigured";

export type ConnectionStatus =
  | "connected"
  | "disconnected"
  | "bridge_required"
  | "not_configured"
  | "error";

export type ExecutionStatus =
  | "dispatched"
  | "failed"
  | "unsupported_hardware"
  | "not_configured";

export interface ACModelFeatures {
  modes: ACMode[];
  fanSpeeds: FanSpeed[];
  minTempC: number;
  maxTempC: number;
  swing: boolean;
  sleep: boolean;
  turbo: boolean;
  timer: boolean;
}

export interface ACState {
  power: boolean;
  temperatureC: number;
  mode: ACMode;
  fanSpeed: FanSpeed;
  swing: SwingMode;
  sleep: boolean;
  turbo: boolean;
  timerMinutes: number | null;
}

export interface ACCommandPayload {
  type:
    | "power"
    | "temperature"
    | "mode"
    | "fanSpeed"
    | "swing"
    | "sleep"
    | "turbo"
    | "timer";
  value: boolean | number | string | null;
  fullState: ACState;
}

export interface DeviceCapabilityReport {
  browserName: string;
  osName: string;
  isMobile: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  isPWA: boolean;
  hasNativeIRBridge: boolean;
  irBridgeVersion: string | null;
  statusCode:
    | "IR_BLASTER_SUPPORTED"
    | "WIFI_INTEGRATION_AVAILABLE"
    | "IR_HARDWARE_NOT_ACCESSIBLE"
    | "NO_COMPATIBLE_METHOD";
  headline: string;
  explanation: string;
}

