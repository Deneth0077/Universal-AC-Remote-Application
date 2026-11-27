"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusCircle, Search, Star, Sliders, Wind } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatControlMethod } from "@/lib/utils";

export default function DevicesPage() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const res = await fetch("/api/devices");
      if (!res.ok) throw new Error("Failed to load devices");
      return res.json();
    },
  });

  const devices: Array<Record<string, unknown>> = data?.devices || [];
  const filtered = devices.filter((d) => {
    const q = search.toLowerCase();
    const brand = d.brandId as { name?: string } | undefined;
    return (
      String(d.deviceName).toLowerCase().includes(q) ||
      String(d.room || "").toLowerCase().includes(q) ||
      String(brand?.name || "").toLowerCase().includes(q)
    );
  });

  async function toggleFavorite(id: string, current: boolean) {
    const res = await fetch(`/api/devices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !current }),
    });
    if (res.ok) {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      toast.success(!current ? "Pinned to favorites" : "Removed from favorites");
    }
  }

  return (
    <AppShell title="My AC Devices">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <Input
              placeholder="Search by name, room, or brand..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Link href="/devices/new">
            <Button>
              <PlusCircle className="h-4 w-4" />
              Add New AC
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center space-y-3">
              <Wind className="h-10 w-10 mx-auto text-slate-400" />
              <h3 className="font-semibold text-lg">No AC devices found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Add an air conditioner by selecting its brand, model, and your
                preferred control channel (Wi-Fi adapter or Android IR bridge).
              </p>
              <Link href="/devices/new">
                <Button>Add Your First AC</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d) => {
              const id = String(d._id);
              const brand = d.brandId as { name?: string } | undefined;
              const model = d.modelId as { modelName?: string; modelNumber?: string } | undefined;
              return (
                <Card key={id} className="flex flex-col justify-between">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-base">
                          {String(d.deviceName)}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {brand?.name} · {model?.modelName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id, Boolean(d.isFavorite))}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Toggle favorite"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            d.isFavorite
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-400"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{String(d.room || "Room")}</Badge>
                      <Badge variant="default">
                        {formatControlMethod(String(d.controlMethod))}
                      </Badge>
                      <Badge
                        variant={
                          d.connectionStatus === "connected" ? "success" : "warning"
                        }
                      >
                        {String(d.connectionStatus).replace(/_/g, " ")}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <Link href={`/remote/${id}`} className="flex-1">
                        <Button className="w-full" size="sm">
                          Open Remote
                        </Button>
                      </Link>
                      <Link href={`/devices/${id}`}>
                        <Button variant="outline" size="sm">
                          <Sliders className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

