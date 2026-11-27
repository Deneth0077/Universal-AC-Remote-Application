import type { ACCommandPayload } from "@/types/ac";

/**
 * Future-compatible native Android WebView / Capacitor IR Bridge interface.
 * When this PWA is wrapped in a native Android shell (e.g., Capacitor or WebView
 * with `@JavascriptInterface`), the native layer injects `window.AndroidIRBridge`.
 * Standard web browsers do NOT provide this object.
 */
export interface AndroidIRBridgeInterface {
  getVersion(): string;
  hasIrEmitter(): boolean;
  transmitPattern(
    carrierFrequencyHz: number,
    patternMicroseconds: number[]
  ): boolean;
  transmitProtocolCommand(protocol: string, commandJson: string): boolean;
}

declare global {
  interface Window {
    AndroidIRBridge?: AndroidIRBridgeInterface;
  }
}

export function hasAndroidIRBridge(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Boolean(
      window.AndroidIRBridge &&
        typeof window.AndroidIRBridge.hasIrEmitter === "function" &&
        window.AndroidIRBridge.hasIrEmitter()
    );
  } catch {
    return false;
  }
}

export function getAndroidIRBridgeVersion(): string | null {
  if (typeof window === "undefined") return null;
  try {
    if (
      window.AndroidIRBridge &&
      typeof window.AndroidIRBridge.getVersion === "function"
    ) {
      return window.AndroidIRBridge.getVersion();
    }
    return null;
  } catch {
    return null;
  }
}

export interface IRDispatchResult {
  executed: boolean;
  status: "dispatched" | "unsupported_hardware" | "failed";
  reason: string;
}

/**
 * Attempts to transmit an AC command through the native Android IR bridge.
 * Never fakes success in a standard browser environment.
 */
export function dispatchViaAndroidIRBridge(
  protocol: string,
  command: ACCommandPayload
): IRDispatchResult {
  if (typeof window === "undefined" || !window.AndroidIRBridge) {
    return {
      executed: false,
      status: "unsupported_hardware",
      reason:
        "No native Android IR bridge detected. Web browsers cannot directly access phone IR transmitters.",
    };
  }

  try {
    if (!window.AndroidIRBridge.hasIrEmitter()) {
      return {
        executed: false,
        status: "unsupported_hardware",
        reason: "Native Android bridge reports no physical IR emitter on this device.",
      };
    }

    const ok = window.AndroidIRBridge.transmitProtocolCommand(
      protocol,
      JSON.stringify(command)
    );

    if (!ok) {
      return {
        executed: false,
        status: "failed",
        reason: `Native Android IR bridge failed to transmit ${protocol} frame.`,
      };
    }

    return {
      executed: true,
      status: "dispatched",
      reason: `IR signal transmitted via AndroidIRBridge (${protocol}).`,
    };
  } catch (err) {
    return {
      executed: false,
      status: "failed",
      reason:
        err instanceof Error
          ? err.message
          : "Unexpected error invoking AndroidIRBridge.",
    };
  }
}

