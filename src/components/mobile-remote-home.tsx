"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Power,
  Snowflake,
  Flame,
  Droplets,
  Fan,
  Sparkles,
  Wind,
  Moon,
  Zap,
  Timer,
  ArrowUpDown,
  Plus,
  Minus,
  Wifi,
  AlertTriangle,
  PlusCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ACCommandPayload,
  ACMode,
  ACState,
  ControlMethod,
  FanSpeed,
  SwingMode,
} from "@/types/ac";
import { dispatchViaAndroidIRBridge } from "@/lib/integrations/android-ir-bridge";
import { detectDeviceCapabilities } from "@/lib/integrations/capability";
import { cToF } from "@/lib/utils";
import { TemperatureDial } from "./remote/temperature-dial";
import { ApkDownloadButton } from "./apk-download-button";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

const emptySubscribe = () => () => {};

const QUICK_BRANDS = [
  "Samsung",
  "LG",
  "Singer",
  "Daikin",
  "Panasonic",
  "Mitsubishi Electric",
  "Gree",
  "Midea",
  "Haier",
];

const MODE_META: Record<
  ACMode,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  cool: { label: "Cool", icon: Snowflake },
  heat: { label: "Heat", icon: Flame },
  dry: { label: "Dry", icon: Droplets },
  fan: { label: "Fan", icon: Fan },
  auto: { label: "Auto", icon: Sparkles },
};

const FAN_SPEEDS: FanSpeed[] = ["auto", "low", "medium", "high", "turbo"];
const SWING_CYCLE: SwingMode[] = ["off", "vertical", "horizontal", "both"];
const TIMER_OPTIONS: Array<number | null> = [null, 30, 60, 120, 240];

interface SavedDevice {
  _id: string;
  deviceName: string;
  room?: string;
  controlMethod: ControlMethod;
  connectionStatus: string;
  currentState: ACState;
  brandId?: { name: string };
  modelId?: {
    modelName: string;
    protocol: string;
    supportedFeatures?: {
      minTempC: number;
      maxTempC: number;
      modes: ACMode[];
      fanSpeeds: FanSpeed[];
      swing: boolean;
      sleep: boolean;
      turbo: boolean;
      timer: boolean;
    };
  };
}

export function MobileRemoteHome() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { data: devicesData } = useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const res = await fetch("/api/devices");
      if (!res.ok) return { devices: [] };
      return res.json();
    },
  });

  const savedDevices: SavedDevice[] = useMemo(
    () => devicesData?.devices || [],
    [devicesData]
  );

  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [quickBrand, setQuickBrand] = useState<string>("Samsung");
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [sending, setSending] = useState(false);

  const activeDevice = useMemo(() => {
    if (savedDevices.length === 0) return null;
    if (selectedDeviceId) {
      return savedDevices.find((d) => d._id === selectedDeviceId) || savedDevices[0];
    }
    return savedDevices[0];
  }, [savedDevices, selectedDeviceId]);

  const [localState, setLocalState] = useState<ACState>({
    power: false,
    temperatureC: 24,
    mode: "cool",
    fanSpeed: "auto",
    swing: "off",
    sleep: false,
    turbo: false,
    timerMinutes: null,
  });

  const state = activeDevice?.currentState ?? localState;
  const minTempC = activeDevice?.modelId?.supportedFeatures?.minTempC ?? 16;
  const maxTempC = activeDevice?.modelId?.supportedFeatures?.maxTempC ?? 30;
  const modes = activeDevice?.modelId?.supportedFeatures?.modes ?? [
    "cool",
    "heat",
    "dry",
    "fan",
    "auto",
  ];

  const capability = useMemo(
    () =>
      isClient
        ? detectDeviceCapabilities(
            Boolean(
              activeDevice &&
                activeDevice.controlMethod.startsWith("wifi_") &&
                activeDevice.connectionStatus === "connected"
            )
          )
        : null,
    [isClient, activeDevice]
  );

  async function dispatchCommand(
    type: ACCommandPayload["type"],
    value: ACCommandPayload["value"],
    nextState: ACState
  ) {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(15);
    }

    // If a real saved device with a configured Wi-Fi or Android IR bridge is active:
    if (activeDevice && activeDevice.controlMethod !== "unconfigured") {
      setSending(true);
      try {
        let clientBridgeResult:
          | { executed: boolean; reason?: string }
          | undefined;

        if (activeDevice.controlMethod === "android_ir_bridge") {
          const ir = dispatchViaAndroidIRBridge(
            activeDevice.modelId?.protocol || `${quickBrand.toUpperCase()}_IR`,
            { type, value, fullState: nextState }
          );
          clientBridgeResult = { executed: ir.executed, reason: ir.reason };
        }

        const res = await fetch(`/api/devices/${activeDevice._id}/command`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            value,
            fullState: nextState,
            clientBridgeResult,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          toast.error(data.error || "Hardware not accessible");
          return;
        }
        setLocalState(data.state || nextState);
        toast.success(data.message || "Command sent");
      } catch {
        toast.error("Network error sending command");
      } finally {
        setSending(false);
      }
      return;
    }

    // Otherwise: check if native Android IR bridge is injected directly
    if (capability?.hasNativeIRBridge) {
      const ir = dispatchViaAndroidIRBridge(`${quickBrand.toUpperCase()}_IR`, {
        type,
        value,
        fullState: nextState,
      });
      if (ir.executed) {
        setLocalState(nextState);
        toast.success(ir.reason);
        return;
      }
    }

    // Standard browser without a paired Wi-Fi AC: update UI preview honestly
    setLocalState(nextState);
  }

  function handlePowerToggle() {
    const nextPower = !state.power;
    dispatchCommand("power", nextPower, { ...state, power: nextPower });
  }

  function handleTempStep(delta: number) {
    const nextTemp = Math.min(maxTempC, Math.max(minTempC, state.temperatureC + delta));
    if (nextTemp === state.temperatureC) return;
    dispatchCommand("temperature", nextTemp, {
      ...state,
      power: true,
      temperatureC: nextTemp,
    });
  }

  return (
    <div className="max-w-md mx-auto space-y-4 pb-6">
      {/* Top Mobile App Device / Brand Bar */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <label className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block mb-1">
              {activeDevice ? "Active AC Unit" : "Quick Brand Remote"}
            </label>
            {savedDevices.length > 0 ? (
              <select
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
                value={activeDevice?._id || ""}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
              >
                {savedDevices.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.deviceName} ({d.brandId?.name || "AC"})
                  </option>
                ))}
              </select>
            ) : (
              <select
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
                value={quickBrand}
                onChange={(e) => setQuickBrand(e.target.value)}
              >
                {QUICK_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b} AC
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-1.5 pt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl font-mono"
              onClick={() => setUnit((u) => (u === "C" ? "F" : "C"))}
            >
              °{unit}
            </Button>
            <Link href="/devices/new">
              <Button variant="outline" size="icon" className="rounded-xl h-9 w-9" aria-label="Add AC">
                <PlusCircle className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Honest Hardware Channel Status */}
        {capability && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              {capability.statusCode === "IR_BLASTER_SUPPORTED" ||
              capability.statusCode === "WIFI_INTEGRATION_AVAILABLE" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              )}
              <span className="truncate text-slate-600 dark:text-slate-300">
                {activeDevice && activeDevice.controlMethod.startsWith("wifi_")
                  ? `Wi-Fi Ready (${activeDevice.connectionStatus})`
                  : capability.hasNativeIRBridge
                  ? "Android IR Blaster Ready"
                  : "Preview UI · Pair Wi-Fi or Android IR"}
              </span>
            </div>
            <Link
              href="/devices/new"
              className="text-sky-600 dark:text-sky-400 font-medium shrink-0 hover:underline flex items-center gap-1"
            >
              <Wifi className="h-3 w-3" /> Pair
            </Link>
          </div>
        )}
      </div>

      {/* Main Remote Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col items-center space-y-5">
        {/* Status Pill + Power Button */}
        <div className="w-full flex items-center justify-between">
          <Badge variant={state.power ? "success" : "secondary"} className="px-3 py-1">
            {state.power ? "AC ON" : "AC OFF"}
          </Badge>
          <span className="text-xs text-slate-400 font-mono">
            {unit === "F" ? `${cToF(state.temperatureC)}°F` : `${state.temperatureC}°C`} ·{" "}
            {state.mode.toUpperCase()}
          </span>
        </div>

        {/* Circular Temperature Dial */}
        <TemperatureDial
          temperatureC={state.temperatureC}
          minTempC={minTempC}
          maxTempC={maxTempC}
          power={state.power}
          mode={state.mode}
          unit={unit}
          disabled={sending}
          onChange={(t) =>
            dispatchCommand("temperature", t, { ...state, temperatureC: t })
          }
        />

        {/* Big Thumb-Friendly Temp - / Power / Temp + Row */}
        <div className="w-full grid grid-cols-3 gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            className="h-16 rounded-2xl flex-col gap-0.5 text-base font-semibold"
            disabled={sending || state.temperatureC <= minTempC}
            onClick={() => handleTempStep(-1)}
          >
            <Minus className="h-5 w-5" />
            <span className="text-[11px] font-normal text-slate-500">Cooler</span>
          </Button>

          <Button
            type="button"
            variant={state.power ? "destructive" : "default"}
            className="h-16 rounded-2xl flex-col gap-0.5 text-base font-semibold shadow-md"
            disabled={sending}
            onClick={handlePowerToggle}
          >
            <Power className="h-6 w-6" />
            <span className="text-[11px] font-medium">
              {state.power ? "Turn OFF" : "Turn ON"}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-16 rounded-2xl flex-col gap-0.5 text-base font-semibold"
            disabled={sending || state.temperatureC >= maxTempC}
            onClick={() => handleTempStep(1)}
          >
            <Plus className="h-5 w-5" />
            <span className="text-[11px] font-normal text-slate-500">Warmer</span>
          </Button>
        </div>
      </div>

      {/* Modes Grid */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Mode
        </span>
        <div className="grid grid-cols-5 gap-2">
          {modes.map((m) => {
            const meta = MODE_META[m];
            const Icon = meta.icon;
            const active = state.mode === m && state.power;
            return (
              <Button
                key={m}
                type="button"
                variant={active ? "default" : "outline"}
                className="h-16 rounded-2xl flex-col gap-1 px-1"
                disabled={sending}
                onClick={() =>
                  dispatchCommand("mode", m, { ...state, power: true, mode: m })
                }
              >
                <Icon className="h-4 w-4" />
                <span className="text-[11px]">{meta.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Fan Speed + Extra Controls */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Fan Speed
            </span>
            <Wind className="h-4 w-4 text-slate-400" />
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {FAN_SPEEDS.map((spd) => (
              <Button
                key={spd}
                type="button"
                size="sm"
                variant={state.fanSpeed === spd && state.power ? "default" : "outline"}
                className="h-10 rounded-xl capitalize text-xs px-1"
                disabled={sending}
                onClick={() =>
                  dispatchCommand("fanSpeed", spd, {
                    ...state,
                    power: true,
                    fanSpeed: spd,
                  })
                }
              >
                {spd}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button
            type="button"
            variant={state.swing !== "off" ? "default" : "outline"}
            className="h-12 rounded-2xl justify-start"
            disabled={sending}
            onClick={() => {
              const idx = SWING_CYCLE.indexOf(state.swing);
              const next = SWING_CYCLE[(idx + 1) % SWING_CYCLE.length];
              dispatchCommand("swing", next, { ...state, swing: next });
            }}
          >
            <ArrowUpDown className="h-4 w-4" />
            <span className="capitalize text-xs">Swing: {state.swing}</span>
          </Button>

          <Button
            type="button"
            variant={state.sleep ? "default" : "outline"}
            className="h-12 rounded-2xl justify-start"
            disabled={sending}
            onClick={() =>
              dispatchCommand("sleep", !state.sleep, {
                ...state,
                sleep: !state.sleep,
              })
            }
          >
            <Moon className="h-4 w-4" />
            <span className="text-xs">Sleep: {state.sleep ? "ON" : "OFF"}</span>
          </Button>

          <Button
            type="button"
            variant={state.turbo ? "default" : "outline"}
            className="h-12 rounded-2xl justify-start"
            disabled={sending}
            onClick={() =>
              dispatchCommand("turbo", !state.turbo, {
                ...state,
                turbo: !state.turbo,
              })
            }
          >
            <Zap className="h-4 w-4" />
            <span className="text-xs">Turbo: {state.turbo ? "ON" : "OFF"}</span>
          </Button>

          <Button
            type="button"
            variant={state.timerMinutes ? "default" : "outline"}
            className="h-12 rounded-2xl justify-start"
            disabled={sending}
            onClick={() => {
              const idx = TIMER_OPTIONS.indexOf(state.timerMinutes);
              const next = TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length];
              dispatchCommand("timer", next, { ...state, timerMinutes: next });
            }}
          >
            <Timer className="h-4 w-4" />
            <span className="text-xs">
              Timer: {state.timerMinutes ? `${state.timerMinutes}m` : "OFF"}
            </span>
          </Button>
        </div>
      </div>

      {!capability?.hasNativeIRBridge && (
        <div className="flex justify-center pt-1">
          <ApkDownloadButton compact />
        </div>
      )}
    </div>
  );
}

