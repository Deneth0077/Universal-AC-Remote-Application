import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cToF(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

export function formatTemp(celsius: number, unit: "C" | "F" = "C"): string {
  if (unit === "F") {
    return `${cToF(celsius)}°F`;
  }
  return `${celsius}°C`;
}

export function formatControlMethod(method: string): string {
  switch (method) {
    case "android_ir_bridge":
      return "Android IR Bridge";
    case "wifi_smartthings":
      return "SmartThings Wi-Fi";
    case "wifi_sensibo":
      return "Sensibo Wi-Fi";
    case "wifi_webhook":
      return "Wi-Fi HTTP Bridge";
    default:
      return "Not Configured";
  }
}

