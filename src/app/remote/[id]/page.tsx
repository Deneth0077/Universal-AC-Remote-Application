"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Sliders } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ACRemoteController } from "@/components/remote/ac-remote-controller";
import { CapabilityBanner } from "@/components/capability-banner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function RemotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["device", id],
    queryFn: async () => {
      const res = await fetch(`/api/devices/${id}`);
      if (!res.ok) throw new Error("Failed to load device");
      return res.json();
    },
  });

  const device = data?.device;
  const unit = meData?.user?.preferences?.temperatureUnit || "C";

  return (
    <AppShell title={device?.deviceName || "Remote Controller"}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/devices">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              All Devices
            </Button>
          </Link>
          <Link href={`/devices/${id}`}>
            <Button variant="outline" size="sm">
              <Sliders className="h-4 w-4" />
              Configure Channel
            </Button>
          </Link>
        </div>

        <CapabilityBanner
          compact
          hasConfiguredWifiDevice={
            device?.controlMethod?.startsWith("wifi_") &&
            device?.connectionStatus === "connected"
          }
        />

        {isLoading ? (
          <Skeleton className="h-[520px] w-full" />
        ) : !device ? (
          <div className="text-center py-12 text-sm text-slate-500">
            AC device not found.
          </div>
        ) : (
          <ACRemoteController device={device} unit={unit} />
        )}
      </div>
    </AppShell>
  );
}

