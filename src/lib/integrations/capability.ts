import type { DeviceCapabilityReport } from "@/types/ac";
import { hasAndroidIRBridge, getAndroidIRBridgeVersion } from "./android-ir-bridge";

function detectBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return "Microsoft Edge";
  if (/SamsungBrowser/i.test(ua)) return "Samsung Internet";
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return "Opera";
  if (/CriOS/i.test(ua) || /Chrome/i.test(ua)) return "Google Chrome";
  if (/FxiOS/i.test(ua) || /Firefox/i.test(ua)) return "Mozilla Firefox";
  if (/Safari/i.test(ua)) return "Apple Safari";
  return "Unknown Browser";
}

function detectOS(ua: string): {
  osName: string;
  isMobile: boolean;
  isAndroid: boolean;
  isIOS: boolean;
} {
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  if (isAndroid) {
    return { osName: "Android", isMobile: true, isAndroid: true, isIOS: false };
  }
  if (isIOS) {
    return { osName: "iOS", isMobile: true, isAndroid: false, isIOS: true };
  }
  if (/Windows/i.test(ua)) {
    return { osName: "Windows", isMobile: false, isAndroid: false, isIOS: false };
  }
  if (/Mac OS X|Macintosh/i.test(ua)) {
    return { osName: "macOS", isMobile: false, isAndroid: false, isIOS: false };
  }
  if (/Linux/i.test(ua)) {
    return { osName: "Linux", isMobile: false, isAndroid: false, isIOS: false };
  }
  return { osName: "Unknown OS", isMobile: false, isAndroid: false, isIOS: false };
}

/**
 * Detects browser, OS, PWA installation status, and native IR bridge presence.
 * IMPORTANT: Standard web browsers cannot detect or access built-in smartphone IR blasters.
 * This function never claims browser detection can reliably detect IR hardware.
 */
export function detectDeviceCapabilities(
  hasConfiguredWifiDevice = false
): DeviceCapabilityReport {
  if (typeof window === "undefined") {
    return {
      browserName: "Server",
      osName: "Server",
      isMobile: false,
      isAndroid: false,
      isIOS: false,
      isPWA: false,
      hasNativeIRBridge: false,
      irBridgeVersion: null,
      statusCode: hasConfiguredWifiDevice
        ? "WIFI_INTEGRATION_AVAILABLE"
        : "IR_HARDWARE_NOT_ACCESSIBLE",
      headline: "Detecting device capabilities...",
      explanation: "Waiting for client environment inspection.",
    };
  }

  const ua = navigator.userAgent || "";
  const browserName = detectBrowser(ua);
  const { osName, isMobile, isAndroid, isIOS } = detectOS(ua);

  const isPWA =
    window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone);

  const hasNativeIRBridge = hasAndroidIRBridge();
  const irBridgeVersion = getAndroidIRBridgeVersion();

  if (hasNativeIRBridge) {
    return {
      browserName,
      osName,
      isMobile,
      isAndroid,
      isIOS,
      isPWA,
      hasNativeIRBridge: true,
      irBridgeVersion,
      statusCode: "IR_BLASTER_SUPPORTED",
      headline: "IR Blaster Supported (Native Android Bridge)",
      explanation:
        "A native Android IR bridge is active and reports an onboard ConsumerIrManager emitter. Infrared commands can be transmitted directly.",
    };
  }

  if (hasConfiguredWifiDevice) {
    return {
      browserName,
      osName,
      isMobile,
      isAndroid,
      isIOS,
      isPWA,
      hasNativeIRBridge: false,
      irBridgeVersion: null,
      statusCode: "WIFI_INTEGRATION_AVAILABLE",
      headline: "Wi-Fi AC Integration Available",
      explanation: `${browserName} on ${osName} cannot access built-in IR hardware directly, but your configured Wi-Fi adapter (SmartThings, Sensibo, or HTTP Bridge) can control your AC over the network.`,
    };
  }

  if (isAndroid || isIOS) {
    return {
      browserName,
      osName,
      isMobile,
      isAndroid,
      isIOS,
      isPWA,
      hasNativeIRBridge: false,
      irBridgeVersion: null,
      statusCode: "IR_HARDWARE_NOT_ACCESSIBLE",
      headline: "IR Hardware Not Accessible from Browser",
      explanation: isAndroid
        ? `Web browsers (${browserName}) do not expose Android's ConsumerIrManager API, and browser detection alone cannot verify whether your phone has a physical IR blaster. Pair a Wi-Fi AC integration or use the native Android IR wrapper.`
        : `iOS devices do not include built-in IR blasters and Safari does not provide an IR API. Use a Wi-Fi AC integration (SmartThings, Sensibo, or local HTTP bridge) to control your AC.`,
    };
  }

  return {
    browserName,
    osName,
    isMobile,
    isAndroid,
    isIOS,
    isPWA,
    hasNativeIRBridge: false,
    irBridgeVersion: null,
    statusCode: "NO_COMPATIBLE_METHOD",
    headline: "No Compatible Control Method Found",
    explanation: `Desktop ${browserName} on ${osName} has no IR emitter and no Wi-Fi AC integration is configured yet. Add a SmartThings, Sensibo, or local HTTP bridge device to control your AC.`,
  };
}

