"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ControlMethod } from "@/types/ac";

export default function DeviceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["device", id],
    queryFn: async () => {
      const res = await fetch(`/api/devices/${id}`);
      if (!res.ok) throw new Error("Failed to load device");
      return res.json();
    },
  });

  const device = data?.device;
  const [deviceName, setDeviceName] = useState("");
  const [room, setRoom] = useState("");
  const [controlMethod, setControlMethod] = useState<ControlMethod>("unconfigured");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [externalDeviceId, setExternalDeviceId] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (device) {
      setDeviceName(device.deviceName || "");
      setRoom(device.room || "");
      setControlMethod(device.controlMethod || "unconfigured");
      setEndpointUrl(device.configuration?.endpointUrl || "");
      setExternalDeviceId(device.configuration?.externalDeviceId || "");
    }
  }, [device]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/devices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceName,
          room,
          controlMethod,
          configuration: {
            endpointUrl,
            externalDeviceId,
            ...(apiToken ? { apiToken } : {}),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Update failed");
        return;
      }
      setApiToken("");
      queryClient.invalidateQueries({ queryKey: ["device", id] });
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      toast.success("Device settings updated");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this AC device and its automations?")) return;
    const res = await fetch(`/api/devices/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Device removed");
      router.push("/devices");
    } else {
      toast.error("Could not delete device");
    }
  }

  return (
    <AppShell title="Device Details">
      {isLoading ? (
        <Skeleton className="h-96 max-w-2xl mx-auto" />
      ) : !device ? (
        <Card className="max-w-xl mx-auto p-8 text-center">
          <p className="text-sm text-slate-500">Device not found.</p>
          <Link href="/devices" className="mt-4 inline-block">
            <Button variant="outline">Back to Devices</Button>
          </Link>
        </Card>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Link href={`/remote/${id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Back to Remote
              </Button>
            </Link>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
              Delete Device
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>{device.deviceName}</CardTitle>
                <Badge
                  variant={
                    device.connectionStatus === "connected" ? "success" : "warning"
                  }
                >
                  {String(device.connectionStatus).replace(/_/g, " ")}
                </Badge>
              </div>
              <CardDescription>
                {device.brandId?.name} · {device.modelId?.modelName} (
                {device.modelId?.modelNumber}) · Protocol:{" "}
                <span className="font-mono">{device.modelId?.protocol}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="deviceName">Device Name</Label>
                    <Input
                      id="deviceName"
                      value={deviceName}
                      onChange={(e) => setDeviceName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="room">Room</Label>
                    <Input
                      id="room"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="controlMethod">Control Method</Label>
                  <select
                    id="controlMethod"
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                    value={controlMethod}
                    onChange={(e) =>
                      setControlMethod(e.target.value as ControlMethod)
                    }
                  >
                    <option value="wifi_webhook">Wi-Fi HTTP Bridge</option>
                    <option value="wifi_smartthings">Samsung SmartThings</option>
                    <option value="wifi_sensibo">Sensibo Cloud</option>
                    <option value="android_ir_bridge">Android IR Bridge</option>
                    <option value="unconfigured">Not Configured</option>
                  </select>
                </div>

                {controlMethod === "wifi_webhook" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="endpointUrl">Endpoint URL</Label>
                    <Input
                      id="endpointUrl"
                      type="url"
                      value={endpointUrl}
                      onChange={(e) => setEndpointUrl(e.target.value)}
                    />
                  </div>
                )}

                {(controlMethod === "wifi_smartthings" ||
                  controlMethod === "wifi_sensibo") && (
                  <div className="space-y-1.5">
                    <Label htmlFor="externalDeviceId">External Device / Pod ID</Label>
                    <Input
                      id="externalDeviceId"
                      value={externalDeviceId}
                      onChange={(e) => setExternalDeviceId(e.target.value)}
                    />
                  </div>
                )}

                {controlMethod.startsWith("wifi_") && (
                  <div className="space-y-1.5">
                    <Label htmlFor="apiToken">
                      Update API Token / Key (leave blank to keep existing)
                    </Label>
                    <Input
                      id="apiToken"
                      type="password"
                      placeholder="••••••••"
                      value={apiToken}
                      onChange={(e) => setApiToken(e.target.value)}
                    />
                  </div>
                )}

                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

