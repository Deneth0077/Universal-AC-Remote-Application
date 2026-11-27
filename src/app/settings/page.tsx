"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { CapabilityBanner } from "@/components/capability-banner";
import { ApkDownloadButton } from "@/components/apk-download-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Failed to load settings");
      return res.json();
    },
  });

  const [unitOverride, setUnitOverride] = useState<"C" | "F" | null>(null);
  const [saving, setSaving] = useState(false);

  const unit: "C" | "F" =
    unitOverride ?? data?.user?.preferences?.temperatureUnit ?? "C";

  async function savePreferences() {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: {
            temperatureUnit: unit,
            theme: (theme as "light" | "dark" | "system") || "system",
          },
        }),
      });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["me"] });
        toast.success("Preferences saved");
      } else {
        toast.error("Failed to save preferences");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Application Settings">
      <div className="max-w-2xl mx-auto space-y-6">
        <CapabilityBanner />

        <Card>
          <CardHeader>
            <CardTitle>Android IR Blaster App (APK)</CardTitle>
            <CardDescription>
              Install the Capacitor Android wrapper to control ACs directly via
              your phone&apos;s built-in IR blaster.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ApkDownloadButton />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Display & Units</CardTitle>
            <CardDescription>
              Customize theme and temperature scale
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Appearance</Label>
              <div className="flex gap-2">
                {(["light", "dark", "system"] as const).map((t) => (
                  <Button
                    key={t}
                    type="button"
                    variant={theme === t ? "default" : "outline"}
                    className="capitalize"
                    onClick={() => setTheme(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Temperature Unit</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={unit === "C" ? "default" : "outline"}
                  onClick={() => setUnitOverride("C")}
                >
                  Celsius (°C)
                </Button>
                <Button
                  type="button"
                  variant={unit === "F" ? "default" : "outline"}
                  onClick={() => setUnitOverride("F")}
                >
                  Fahrenheit (°F)
                </Button>
              </div>
            </div>

            <Button onClick={savePreferences} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Preferences
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
