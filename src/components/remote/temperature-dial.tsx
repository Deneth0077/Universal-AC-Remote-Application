"use client";

import { Minus, Plus } from "lucide-react";
import type { ACMode } from "@/types/ac";
import { cToF } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface TemperatureDialProps {
  temperatureC: number;
  minTempC: number;
  maxTempC: number;
  power: boolean;
  mode: ACMode;
  unit?: "C" | "F";
  disabled?: boolean;
  onChange: (newTempC: number) => void;
}

const MODE_ACCENTS: Record<ACMode, { stroke: string; glow: string; label: string }> = {
  cool: {
    stroke: "#0ea5e9",
    glow: "shadow-sky-500/20",
    label: "Cooling",
  },
  heat: {
    stroke: "#f97316",
    glow: "shadow-orange-500/20",
    label: "Heating",
  },
  dry: {
    stroke: "#14b8a6",
    glow: "shadow-teal-500/20",
    label: "Dehumidify",
  },
  fan: {
    stroke: "#64748b",
    glow: "shadow-slate-500/20",
    label: "Fan Only",
  },
  auto: {
    stroke: "#8b5cf6",
    glow: "shadow-violet-500/20",
    label: "Auto Climate",
  },
};

export function TemperatureDial({
  temperatureC,
  minTempC,
  maxTempC,
  power,
  mode,
  unit = "C",
  disabled = false,
  onChange,
}: TemperatureDialProps) {
  const accent = MODE_ACCENTS[mode] || MODE_ACCENTS.cool;
  const ratio = Math.min(
    1,
    Math.max(0, (temperatureC - minTempC) / Math.max(1, maxTempC - minTempC))
  );

  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75; // 270-degree dial arc
  const dashOffset = arcLength * (1 - ratio);

  const displayValue = unit === "F" ? cToF(temperatureC) : temperatureC;

  return (
    <div className="flex flex-col items-center select-none">
      <div
        className={`relative flex items-center justify-center w-72 h-72 rounded-full transition-all duration-300 ${
          power ? `shadow-2xl ${accent.glow}` : "opacity-60"
        }`}
      >
        <svg className="w-72 h-72 -rotate-[225deg]" viewBox="0 0 260 260">
          {/* Background Track */}
          <circle
            cx="130"
            cy="130"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />
          {/* Active Arc */}
          <circle
            cx="130"
            cy="130"
            r={radius}
            fill="none"
            stroke={power ? accent.stroke : "#94a3b8"}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300 ease-out"
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {power ? accent.label : "Standby"}
          </span>
          <div className="mt-1 flex items-start">
            <span className="text-6xl font-bold tracking-tight tabular-nums">
              {displayValue}
            </span>
            <span className="text-2xl font-semibold text-slate-500 dark:text-slate-400 mt-1.5 ml-0.5">
              °{unit}
            </span>
          </div>
          <span className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Range {unit === "F" ? cToF(minTempC) : minTempC}° –{" "}
            {unit === "F" ? cToF(maxTempC) : maxTempC}°{unit}
          </span>
        </div>
      </div>

      {/* Stepper Controls */}
      <div className="flex items-center gap-6 -mt-4 z-10">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-12 w-12 rounded-full shadow-md"
          disabled={disabled || !power || temperatureC <= minTempC}
          onClick={() => onChange(Math.max(minTempC, temperatureC - 1))}
          aria-label="Decrease temperature"
        >
          <Minus className="h-5 w-5" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-12 w-12 rounded-full shadow-md"
          disabled={disabled || !power || temperatureC >= maxTempC}
          onClick={() => onChange(Math.min(maxTempC, temperatureC + 1))}
          aria-label="Increase temperature"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

