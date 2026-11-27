"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AutomationsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [time, setTime] = useState("22:00");
  const [power, setPower] = useState(true);
  const [temperatureC, setTemperatureC] = useState(24);
  const [mode, setMode] = useState<"cool" | "heat" | "dry" | "fan" | "auto">("cool");
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5]);
  const [submitting, setSubmitting] = useState(false);

  const { data: devicesData } = useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const res = await fetch("/api/devices");
      if (!res.ok) throw new Error("Failed to load devices");
      return res.json();
    },
  });

  const { data: automationsData } = useQuery({
    queryKey: ["automations"],
    queryFn: async () => {
      const res = await fetch("/api/automations");
      if (!res.ok) throw new Error("Failed to load automations");
      return res.json();
    },
  });

  const devices: Array<{ _id: string; deviceName: string }> =
    devicesData?.devices || [];
  const automations: Array<Record<string, unknown>> =
    automationsData?.automations || [];

  function toggleDay(day: number) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!deviceId || !name.trim() || daysOfWeek.length === 0) {
      toast.error("Select a device, name, and at least one day.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          automationName: name.trim(),
          schedule: { time, daysOfWeek, timezone: "UTC" },
          actions: { power, temperatureC, mode },
          enabled: true,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Could not create automation");
        return;
      }
      setName("");
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation created");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleEnabled(id: string, enabled: boolean) {
    const res = await fetch(`/api/automations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !enabled }),
    });
    if (res.ok) {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/automations/${id}`, { method: "DELETE" });
    if (res.ok) {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation deleted");
    }
  }

  return (
    <AppShell title="Automations">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>New Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="autoName">Automation Name</Label>
                <Input
                  id="autoName"
                  placeholder="Night Cooling"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="autoDevice">AC Device</Label>
                <select
                  id="autoDevice"
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  required
                >
                  <option value="">Select device...</option>
                  {devices.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.deviceName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="autoTime">Time</Label>
                  <Input
                    id="autoTime"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="autoTemp">Temp (°C)</Label>
                  <Input
                    id="autoTemp"
                    type="number"
                    min={16}
                    max={30}
                    value={temperatureC}
                    onChange={(e) => setTemperatureC(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="autoPower">Power</Label>
                  <select
                    id="autoPower"
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                    value={power ? "on" : "off"}
                    onChange={(e) => setPower(e.target.value === "on")}
                  >
                    <option value="on">Turn ON</option>
                    <option value="off">Turn OFF</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="autoMode">Mode</Label>
                  <select
                    id="autoMode"
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                    value={mode}
                    onChange={(e) =>
                      setMode(
                        e.target.value as "cool" | "heat" | "dry" | "fan" | "auto"
                      )
                    }
                  >
                    <option value="cool">Cool</option>
                    <option value="heat">Heat</option>
                    <option value="dry">Dry</option>
                    <option value="fan">Fan</option>
                    <option value="auto">Auto</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Days</Label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.map((label, idx) => (
                    <Button
                      key={label}
                      type="button"
                      size="sm"
                      variant={daysOfWeek.includes(idx) ? "default" : "outline"}
                      onClick={() => toggleDay(idx)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Create Automation
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Configured Schedules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {automations.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                <Clock className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                No automations configured yet.
              </div>
            ) : (
              automations.map((a) => {
                const dev = a.deviceId as { deviceName?: string } | undefined;
                const sched = a.schedule as { time: string; daysOfWeek: number[] };
                const act = a.actions as {
                  power: boolean;
                  temperatureC?: number;
                  mode?: string;
                };
                return (
                  <div
                    key={String(a._id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {String(a.automationName)}
                        </span>
                        <Badge variant={a.enabled ? "success" : "secondary"}>
                          {a.enabled ? "Enabled" : "Paused"}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {dev?.deviceName || "Device"} · {sched.time} ·{" "}
                        {sched.daysOfWeek.map((d) => DAYS[d]).join(", ")} ·{" "}
                        {act.power
                          ? `ON ${act.temperatureC ?? 24}°C (${act.mode ?? "cool"})`
                          : "OFF"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          toggleEnabled(String(a._id), Boolean(a.enabled))
                        }
                      >
                        {a.enabled ? "Pause" : "Enable"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(String(a._id))}
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

