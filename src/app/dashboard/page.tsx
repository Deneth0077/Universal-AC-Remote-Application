"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Wind,
  PlusCircle,
  Star,
  Activity,
  Wifi,
  Sliders,
  ArrowRight,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CapabilityBanner } from "@/components/capability-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatControlMethod, formatTemp } from "@/lib/utils";

export default function DashboardPage() {
  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Failed to load profile");
      return res.json();
    },
  });

  const { data: devicesData, isLoading: loadingDevices } = useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const res = await fetch("/api/devices");
      if (!res.ok) throw new Error("Failed to load devices");
      return res.json();
    },
  });

  const { data: activityData, isLoading: loadingActivity } = useQuery({
    queryKey: ["activity", "recent"],
    queryFn: async () => {
      const res = await fetch("/api/activity?limit=6");
      if (!res.ok) throw new Error("Failed to load activity");
      return res.json();
    },
  });

  const user = meData?.user;
  const unit = user?.preferences?.temperatureUnit || "C";
  const devices: Array<Record<string, unknown>> = devicesData?.devices || [];
  const logs: Array<Record<string, unknown>> = activityData?.logs || [];

  const favorites = devices.filter((d) => d.isFavorite);
  const connectedWifi = devices.some(
    (d) =>
      String(d.controlMethod).startsWith("wifi_") &&
      d.connectionStatus === "connected"
  );
  const recentDevices = devices.slice(0, 4);

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome back{user?.name ? `, ${user.name}` : ""}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Monitor your registered air conditioners and launch remotes quickly.
            </p>
          </div>
          <Link href="/devices/new">
            <Button className="rounded-xl">
              <PlusCircle className="h-4 w-4" />
              Add New AC
            </Button>
          </Link>
        </div>

        {/* Capability Detection Banner */}
        <CapabilityBanner hasConfiguredWifiDevice={connectedWifi} />

        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Registered ACs
                </p>
                <p className="text-2xl font-bold mt-1">{devices.length}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Wind className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Favorites
                </p>
                <p className="text-2xl font-bold mt-1">{favorites.length}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Star className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Wi-Fi Connected
                </p>
                <p className="text-2xl font-bold mt-1">
                  {devices.filter((d) => d.connectionStatus === "connected").length}
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Wifi className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Recent Commands
                </p>
                <p className="text-2xl font-bold mt-1">{logs.length}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Activity className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Remote Access & Recent Devices */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Quick Remote Access</CardTitle>
              <Link
                href="/devices"
                className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400 flex items-center gap-1"
              >
                All devices <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingDevices ? (
                <div className="space-y-3">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : recentDevices.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No AC units registered yet. Add your first unit to get started.
                  </p>
                  <Link href="/devices/new">
                    <Button size="sm">Add Your First AC</Button>
                  </Link>
                </div>
              ) : (
                recentDevices.map((d) => {
                  const brand = d.brandId as { name?: string } | undefined;
                  const state = d.currentState as {
                    power?: boolean;
                    temperatureC?: number;
                    mode?: string;
                  };
                  return (
                    <div
                      key={String(d._id)}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">
                            {String(d.deviceName)}
                          </span>
                          <Badge
                            variant={
                              d.connectionStatus === "connected"
                                ? "success"
                                : "warning"
                            }
                          >
                            {String(d.connectionStatus).replace(/_/g, " ")}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {brand?.name || "AC"} ·{" "}
                          {formatControlMethod(String(d.controlMethod))} ·{" "}
                          {state?.power
                            ? `${formatTemp(state.temperatureC || 24, unit)} (${state.mode})`
                            : "Standby"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={`/devices/${String(d._id)}`}>
                          <Button variant="ghost" size="sm">
                            <Sliders className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/remote/${String(d._id)}`}>
                          <Button size="sm">Open Remote</Button>
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Link
                href="/activity"
                className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingActivity ? (
                <div className="space-y-2">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : logs.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                  No commands logged yet.
                </p>
              ) : (
                logs.map((log) => {
                  const dev = log.deviceId as { deviceName?: string } | undefined;
                  return (
                    <div
                      key={String(log._id)}
                      className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-medium">
                          {dev?.deviceName || "Device"} · {String(log.action)}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 line-clamp-1">
                          {String(log.details || "")}
                        </p>
                      </div>
                      <Badge
                        variant={
                          log.executionStatus === "dispatched"
                            ? "success"
                            : "warning"
                        }
                      >
                        {String(log.executionStatus).replace(/_/g, " ")}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

