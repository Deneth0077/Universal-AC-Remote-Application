"use client";

import { useState } from "react";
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
  Star,
  AlertCircle,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ACCommandPayload,
  ACMode,
  ACModelFeatures,
  ACState,
  ControlMethod,
  FanSpeed,
  SwingMode,
} from "@/types/ac";
import { dispatchViaAndroidIRBridge } from "@/lib/integrations/android-ir-bridge";
import { TemperatureDial } from "./temperature-dial";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatControlMethod } from "@/lib/utils";

export interface RemoteDeviceProps {
  device: {
    _id: string;
    deviceName: string;
    room?: string;
    controlMethod: ControlMethod;
    connectionStatus: string;
    isFavorite: boolean;
    currentState: ACState;
    brandId: { name: string; slug: string };
    modelId: {
      modelName: string;
      modelNumber: string;
      protocol: string;
      supportedFeatures: ACModelFeatures;
      verified: boolean;
    };
  };
  unit?: "C" | "F";
}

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

const SWING_CYCLE: SwingMode[] = ["off", "vertical", "horizontal", "both"];
const TIMER_OPTIONS: Array<number | null> = [null, 30, 60, 120, 240, 480];

export function ACRemoteController({ device, unit = "C" }: RemoteDeviceProps) {
  const [state, setState] = useState<ACState>(device.currentState);
  const [isFavorite, setIsFavorite] = useState<boolean>(device.isFavorite);
  const [sending, setSending] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const features = device.modelId.supportedFeatures;

  async function sendCommand(
    type: ACCommandPayload["type"],
    value: ACCommandPayload["value"],
    nextState: ACState
  ) {
    setSending(true);
    setLastError(null);

    try {
      let clientBridgeResult: { executed: boolean; reason?: string } | undefined;
      if (device.controlMethod === "android_ir_bridge") {
        const irResult = dispatchViaAndroidIRBridge(device.modelId.protocol, {
          type,
          value,
          fullState: nextState,
        });
        clientBridgeResult = {
          executed: irResult.executed,
          reason: irResult.reason,
        };
      }

      const res = await fetch(`/api/devices/${device._id}/command`, {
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
        const msg =
          data.error || "Command could not be dispatched to the AC hardware.";
        setLastError(msg);
        toast.error(msg);
        return;
      }

      setState(data.state || nextState);
      toast.success(data.message || "Command sent");
    } catch {
      const msg = "Network error communicating with control server.";
      setLastError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  }

  async function toggleFavorite() {
    const next = !isFavorite;
    setIsFavorite(next);
    const res = await fetch(`/api/devices/${device._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: next }),
    });
    if (res.ok) {
      toast.success(next ? "Added to favorites" : "Removed from favorites");
    } else {
      setIsFavorite(!next);
      toast.error("Could not update favorite status");
    }
  }

  function handleTogglePower() {
    const nextPower = !state.power;
    sendCommand("power", nextPower, { ...state, power: nextPower });
  }

  function handleTempChange(newTempC: number) {
    sendCommand("temperature", newTempC, { ...state, temperatureC: newTempC });
  }

  function handleModeChange(mode: ACMode) {
    sendCommand("mode", mode, { ...state, mode });
  }

  function handleFanSpeed(fanSpeed: FanSpeed) {
    sendCommand("fanSpeed", fanSpeed, { ...state, fanSpeed });
  }

  function handleCycleSwing() {
    const idx = SWING_CYCLE.indexOf(state.swing);
    const nextSwing = SWING_CYCLE[(idx + 1) % SWING_CYCLE.length];
    sendCommand("swing", nextSwing, { ...state, swing: nextSwing });
  }

  function handleToggleSleep() {
    const nextSleep = !state.sleep;
    sendCommand("sleep", nextSleep, { ...state, sleep: nextSleep });
  }

  function handleToggleTurbo() {
    const nextTurbo = !state.turbo;
    sendCommand("turbo", nextTurbo, { ...state, turbo: nextTurbo });
  }

  function handleCycleTimer() {
    const idx = TIMER_OPTIONS.indexOf(state.timerMinutes);
    const nextTimer = TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length];
    sendCommand("timer", nextTimer, { ...state, timerMinutes: nextTimer });
  }

  return (
    <div className="space-y-6">
      {/* Header Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold tracking-tight">
              {device.deviceName}
            </h2>
            <Badge variant={device.modelId.verified ? "success" : "secondary"}>
              {device.modelId.verified ? "Verified Model" : "Community Profile"}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {device.brandId.name} · {device.modelId.modelName} ({device.modelId.modelNumber})
            {device.room ? ` · ${device.room}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="default">
            {formatControlMethod(device.controlMethod)}
          </Badge>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleFavorite}
            aria-label="Toggle favorite"
          >
            <Star
              className={`h-4 w-4 ${
                isFavorite ? "fill-amber-400 text-amber-400" : ""
              }`}
            />
          </Button>
        </div>
      </div>

      {/* Honest Error / Channel Warning */}
      {lastError && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Command Not Dispatched</p>
            <p className="mt-0.5 text-xs sm:text-sm opacity-90">{lastError}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Temperature Dial & Power */}
        <Card className="lg:col-span-6 flex flex-col items-center justify-center p-6 sm:p-8">
          <TemperatureDial
            temperatureC={state.temperatureC}
            minTempC={features.minTempC}
            maxTempC={features.maxTempC}
            power={state.power}
            mode={state.mode}
            unit={unit}
            disabled={sending}
            onChange={handleTempChange}
          />

          <div className="mt-8 w-full max-w-xs">
            <Button
              size="lg"
              variant={state.power ? "destructive" : "default"}
              className="w-full rounded-2xl h-13 text-base font-semibold"
              disabled={sending}
              onClick={handleTogglePower}
            >
              <Power className="h-5 w-5" />
              {state.power ? "Turn Power OFF" : "Turn Power ON"}
            </Button>
          </div>
        </Card>

        {/* Right: Modes, Fan Speed & Special Features */}
        <div className="lg:col-span-6 space-y-6">
          {/* Modes */}
          <Card>
            <CardContent className="p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Operating Mode
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {features.modes.map((m) => {
                  const meta = MODE_META[m];
                  const Icon = meta.icon;
                  const active = state.mode === m && state.power;
                  return (
                    <Button
                      key={m}
                      variant={active ? "default" : "outline"}
                      className="flex-col h-16 gap-1.5"
                      disabled={sending}
                      onClick={() => handleModeChange(m)}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-xs">{meta.label}</span>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Fan Speed */}
          <Card>
            <CardContent className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Fan Speed
                </h3>
                <Wind className="h-4 w-4 text-slate-400" />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {features.fanSpeeds.map((speed) => {
                  const active = state.fanSpeed === speed && state.power;
                  return (
                    <Button
                      key={speed}
                      variant={active ? "default" : "outline"}
                      size="sm"
                      className="capitalize h-10"
                      disabled={sending}
                      onClick={() => handleFanSpeed(speed)}
                    >
                      {speed}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Model-supported Extra Controls */}
          <Card>
            <CardContent className="p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Model Features
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {features.swing && (
                  <Button
                    variant={state.swing !== "off" ? "default" : "outline"}
                    className="h-12 justify-start"
                    disabled={sending}
                    onClick={handleCycleSwing}
                  >
                    <ArrowUpDown className="h-4 w-4" />
                    <span className="capitalize">Swing: {state.swing}</span>
                  </Button>
                )}

                {features.sleep && (
                  <Button
                    variant={state.sleep ? "default" : "outline"}
                    className="h-12 justify-start"
                    disabled={sending}
                    onClick={handleToggleSleep}
                  >
                    <Moon className="h-4 w-4" />
                    <span>Sleep: {state.sleep ? "ON" : "OFF"}</span>
                  </Button>
                )}

                {features.turbo && (
                  <Button
                    variant={state.turbo ? "default" : "outline"}
                    className="h-12 justify-start"
                    disabled={sending}
                    onClick={handleToggleTurbo}
                  >
                    <Zap className="h-4 w-4" />
                    <span>Turbo: {state.turbo ? "ON" : "OFF"}</span>
                  </Button>
                )}

                {features.timer && (
                  <Button
                    variant={state.timerMinutes ? "default" : "outline"}
                    className="h-12 justify-start"
                    disabled={sending}
                    onClick={handleCycleTimer}
                  >
                    <Timer className="h-4 w-4" />
                    <span>
                      Timer:{" "}
                      {state.timerMinutes
                        ? `${state.timerMinutes} min`
                        : "OFF"}
                    </span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

