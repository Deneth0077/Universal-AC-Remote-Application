"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ControlMethod } from "@/types/ac";

function AddDeviceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialBrandSlug = searchParams.get("brand") || "";
  const initialModelId = searchParams.get("model") || "";

  const [selectedBrandSlug, setSelectedBrandSlug] = useState(initialBrandSlug);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [selectedModelId, setSelectedModelId] = useState(initialModelId);
  const [deviceName, setDeviceName] = useState("");
  const [room, setRoom] = useState("Living Room");
  const [controlMethod, setControlMethod] = useState<ControlMethod>("wifi_webhook");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [externalDeviceId, setExternalDeviceId] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: brandsData } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Failed to load brands");
      return res.json();
    },
  });

  const brands: Array<{ _id: string; name: string; slug: string }> =
    brandsData?.brands || [];

  useEffect(() => {
    if (selectedBrandSlug && brands.length > 0) {
      const match = brands.find((b) => b.slug === selectedBrandSlug);
      if (match) setSelectedBrandId(match._id);
    }
  }, [selectedBrandSlug, brands]);

  const { data: modelsData } = useQuery({
    queryKey: ["brand-models", selectedBrandSlug],
    enabled: Boolean(selectedBrandSlug),
    queryFn: async () => {
      const res = await fetch(`/api/brands/${selectedBrandSlug}/models`);
      if (!res.ok) throw new Error("Failed to load models");
      return res.json();
    },
  });

  const models: Array<{
    _id: string;
    modelName: string;
    modelNumber: string;
    protocol: string;
  }> = modelsData?.models || [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBrandId || !selectedModelId || !deviceName.trim()) {
      toast.error("Please select a brand, model, and enter a device name.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandId: selectedBrandId,
          modelId: selectedModelId,
          deviceName: deviceName.trim(),
          room: room.trim(),
          controlMethod,
          configuration: {
            endpointUrl: endpointUrl.trim(),
            externalDeviceId: externalDeviceId.trim(),
            apiToken: apiToken.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not add AC device");
        return;
      }
      toast.success("AC device registered!");
      router.push(`/remote/${data.device._id}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2 mb-1">
          <Link href="/devices">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
        </div>
        <CardTitle>Register New Air Conditioner</CardTitle>
        <CardDescription>
          Choose your AC brand, model, and a real control channel. API tokens
          are encrypted with AES-256-GCM before storage.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="brand">AC Brand</Label>
              <select
                id="brand"
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                value={selectedBrandSlug}
                onChange={(e) => {
                  const slug = e.target.value;
                  setSelectedBrandSlug(slug);
                  const match = brands.find((b) => b.slug === slug);
                  setSelectedBrandId(match?._id || "");
                  setSelectedModelId("");
                }}
                required
              >
                <option value="">Select brand...</option>
                {brands.map((b) => (
                  <option key={b._id} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="model">AC Model</Label>
              <select
                id="model"
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                disabled={!selectedBrandSlug}
                required
              >
                <option value="">Select model...</option>
                {models.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.modelName} ({m.modelNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="deviceName">Device Name</Label>
              <Input
                id="deviceName"
                placeholder="e.g., Master Bedroom AC"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="room">Room</Label>
              <Input
                id="room"
                placeholder="Living Room"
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
              onChange={(e) => setControlMethod(e.target.value as ControlMethod)}
            >
              <option value="wifi_webhook">
                Wi-Fi HTTP Bridge (Home Assistant / ESPHome / Local Webhook)
              </option>
              <option value="wifi_smartthings">
                Wi-Fi Cloud: Samsung SmartThings
              </option>
              <option value="wifi_sensibo">Wi-Fi Cloud: Sensibo</option>
              <option value="android_ir_bridge">
                Native Android IR Bridge (Requires Android IR Wrapper)
              </option>
              <option value="unconfigured">Configure Later</option>
            </select>
          </div>

          {controlMethod === "wifi_webhook" && (
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="endpointUrl">Bridge Endpoint URL</Label>
                <Input
                  id="endpointUrl"
                  type="url"
                  placeholder="https://your-home-bridge.local/api/ac/command"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apiToken">Bearer Token (Optional)</Label>
                <Input
                  id="apiToken"
                  type="password"
                  placeholder="Encrypted before storage"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                />
              </div>
            </div>
          )}

          {(controlMethod === "wifi_smartthings" ||
            controlMethod === "wifi_sensibo") && (
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="externalDeviceId">
                  {controlMethod === "wifi_smartthings"
                    ? "SmartThings Device ID"
                    : "Sensibo Pod ID"}
                </Label>
                <Input
                  id="externalDeviceId"
                  placeholder="Enter device / pod identifier"
                  value={externalDeviceId}
                  onChange={(e) => setExternalDeviceId(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apiToken">
                  {controlMethod === "wifi_smartthings"
                    ? "Personal Access Token"
                    : "Sensibo API Key"}
                </Label>
                <Input
                  id="apiToken"
                  type="password"
                  placeholder="Encrypted with AES-256-GCM"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                />
              </div>
            </div>
          )}

          {controlMethod === "android_ir_bridge" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              Standard web browsers cannot access built-in smartphone IR
              transmitters. Commands will only transmit when opened inside a
              native Android wrapper exposing{" "}
              <code className="font-mono">window.AndroidIRBridge</code>.
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Save AC Device
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function AddDevicePage() {
  return (
    <AppShell title="Add New AC">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <AddDeviceForm />
      </Suspense>
    </AppShell>
  );
}

