import { z } from "zod";

export const createDeviceSchema = z.object({
  brandId: z.string().min(1, "Brand is required"),
  modelId: z.string().min(1, "Model is required"),
  deviceName: z
    .string()
    .trim()
    .min(2, "Device name must be at least 2 characters")
    .max(60),
  room: z.string().trim().max(40).optional(),
  controlMethod: z.enum([
    "android_ir_bridge",
    "wifi_smartthings",
    "wifi_sensibo",
    "wifi_webhook",
    "unconfigured",
  ]),
  isFavorite: z.boolean().optional(),
  configuration: z
    .object({
      endpointUrl: z.string().trim().url().optional().or(z.literal("")),
      externalDeviceId: z.string().trim().max(120).optional(),
      apiToken: z.string().trim().max(512).optional(),
      irProtocolOverride: z.string().trim().max(40).optional(),
    })
    .optional(),
});

export const updateDeviceSchema = z.object({
  deviceName: z.string().trim().min(2).max(60).optional(),
  room: z.string().trim().max(40).optional(),
  controlMethod: z
    .enum([
      "android_ir_bridge",
      "wifi_smartthings",
      "wifi_sensibo",
      "wifi_webhook",
      "unconfigured",
    ])
    .optional(),
  isFavorite: z.boolean().optional(),
  configuration: z
    .object({
      endpointUrl: z.string().trim().url().optional().or(z.literal("")),
      externalDeviceId: z.string().trim().max(120).optional(),
      apiToken: z.string().trim().max(512).optional(),
      irProtocolOverride: z.string().trim().max(40).optional(),
    })
    .optional(),
});

export const commandSchema = z.object({
  type: z.enum([
    "power",
    "temperature",
    "mode",
    "fanSpeed",
    "swing",
    "sleep",
    "turbo",
    "timer",
  ]),
  value: z.union([z.boolean(), z.number(), z.string(), z.null()]),
  fullState: z.object({
    power: z.boolean(),
    temperatureC: z.number().min(14).max(32),
    mode: z.enum(["cool", "heat", "dry", "fan", "auto"]),
    fanSpeed: z.enum(["auto", "low", "medium", "high", "turbo"]),
    swing: z.enum(["off", "vertical", "horizontal", "both"]),
    sleep: z.boolean(),
    turbo: z.boolean(),
    timerMinutes: z.number().min(0).max(1440).nullable(),
  }),
  clientBridgeResult: z
    .object({
      executed: z.boolean(),
      reason: z.string().optional(),
    })
    .optional(),
});

export const automationSchema = z.object({
  deviceId: z.string().min(1, "Device is required"),
  automationName: z.string().trim().min(2).max(80),
  schedule: z.object({
    time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
    daysOfWeek: z.array(z.number().min(0).max(6)).min(1, "Select at least one day"),
    timezone: z.string().default("UTC"),
  }),
  actions: z.object({
    power: z.boolean(),
    temperatureC: z.number().min(14).max(32).optional(),
    mode: z.enum(["cool", "heat", "dry", "fan", "auto"]).optional(),
    fanSpeed: z.enum(["auto", "low", "medium", "high", "turbo"]).optional(),
  }),
  enabled: z.boolean().default(true),
});

