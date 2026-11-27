"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatControlMethod } from "@/lib/utils";

export default function FavoritesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const res = await fetch("/api/devices");
      if (!res.ok) throw new Error("Failed to load devices");
      return res.json();
    },
  });

  const favorites = (data?.devices || []).filter(
    (d: { isFavorite?: boolean }) => d.isFavorite
  );

  return (
    <AppShell title="Favorites">
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : favorites.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center space-y-3">
            <Star className="h-10 w-10 mx-auto text-amber-400" />
            <h3 className="font-semibold text-lg">No favorite ACs yet</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Star any AC device from My ACs or the Remote Controller to pin it here.
            </p>
            <Link href="/devices">
              <Button variant="outline">Browse My ACs</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {favorites.map((d: Record<string, unknown>) => {
            const brand = d.brandId as { name?: string } | undefined;
            return (
              <Card key={String(d._id)}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{String(d.deviceName)}</h3>
                      <p className="text-xs text-slate-500">
                        {brand?.name} · {String(d.room || "")}
                      </p>
                    </div>
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  </div>
                  <Badge variant="secondary">
                    {formatControlMethod(String(d.controlMethod))}
                  </Badge>
                  <Link href={`/remote/${String(d._id)}`} className="block">
                    <Button className="w-full" size="sm">
                      Open Remote
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}

