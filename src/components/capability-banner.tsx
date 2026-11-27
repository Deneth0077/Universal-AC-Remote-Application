"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Smartphone,
  Wifi,
  Info,
} from "lucide-react";
import { detectDeviceCapabilities } from "@/lib/integrations/capability";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const emptySubscribe = () => () => {};

export function CapabilityBanner({
  hasConfiguredWifiDevice = false,
  compact = false,
}: {
  hasConfiguredWifiDevice?: boolean;
  compact?: boolean;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const report = useMemo(
    () => (isClient ? detectDeviceCapabilities(hasConfiguredWifiDevice) : null),
    [isClient, hasConfiguredWifiDevice]
  );

  if (!report) return null;

  const isSupported =
    report.statusCode === "IR_BLASTER_SUPPORTED" ||
    report.statusCode === "WIFI_INTEGRATION_AVAILABLE";

  const Icon =
    report.statusCode === "IR_BLASTER_SUPPORTED"
      ? CheckCircle2
      : report.statusCode === "WIFI_INTEGRATION_AVAILABLE"
      ? Wifi
      : report.statusCode === "IR_HARDWARE_NOT_ACCESSIBLE"
      ? AlertTriangle
      : Info;

  const badgeVariant =
    report.statusCode === "IR_BLASTER_SUPPORTED" ||
    report.statusCode === "WIFI_INTEGRATION_AVAILABLE"
      ? "success"
      : report.statusCode === "IR_HARDWARE_NOT_ACCESSIBLE"
      ? "warning"
      : "secondary";

  return (
    <Card
      className={
        isSupported
          ? "border-emerald-200/80 dark:border-emerald-900/60"
          : "border-amber-200/80 dark:border-amber-900/60"
      }
    >
      <CardContent className={compact ? "p-4" : "p-5"}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 rounded-xl p-2 ${
                isSupported
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-sm">{report.headline}</span>
                <Badge variant={badgeVariant}>
                  {report.statusCode.replace(/_/g, " ")}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {report.explanation}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            <Badge variant="secondary">
              <Smartphone className="h-3 w-3" />
              {report.osName} · {report.browserName}
            </Badge>
            <Badge variant="secondary">
              <Cpu className="h-3 w-3" />
              {report.isPWA ? "PWA Installed" : "Browser Tab"}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
