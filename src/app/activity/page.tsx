"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function ActivityPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["activity", "all"],
    queryFn: async () => {
      const res = await fetch("/api/activity?limit=100");
      if (!res.ok) throw new Error("Failed to load activity logs");
      return res.json();
    },
  });

  const logs: Array<Record<string, unknown>> = data?.logs || [];

  return (
    <AppShell title="Activity History">
      <Card>
        <CardHeader>
          <CardTitle>Command Audit Log</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <Activity className="h-8 w-8 mx-auto mb-2 text-slate-400" />
              No command activity recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => {
                const dev = log.deviceId as { deviceName?: string } | undefined;
                return (
                  <div
                    key={String(log._id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {dev?.deviceName || "Unknown Device"}
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          {String(log.action)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {String(log.details || "")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-400">
                        {new Date(String(log.timestamp)).toLocaleString()}
                      </span>
                      <Badge
                        variant={
                          log.executionStatus === "dispatched"
                            ? "success"
                            : log.executionStatus === "failed"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {String(log.executionStatus).replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

