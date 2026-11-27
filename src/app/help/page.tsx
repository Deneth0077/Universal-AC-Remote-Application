import Link from "next/link";
import { HelpCircle, Smartphone, Wifi, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CapabilityBanner } from "@/components/capability-banner";
import { ApkDownloadButton } from "@/components/apk-download-button";
import { Button } from "@/components/ui/button";

export default function HelpPage() {
  return (
    <AppShell title="Help & Support">
      <div className="max-w-3xl mx-auto space-y-6">
        <CapabilityBanner />

        <Card id="apk">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-sky-500" />
              Why can&apos;t a web browser use my phone&apos;s IR Blaster?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
            <p>
              Web standards (Chrome, Safari, Firefox, Edge) do not expose an API
              to access Android&apos;s <code className="font-mono">ConsumerIrManager</code>{" "}
              hardware, and iPhones do not include an IR transmitter.
            </p>
            <p>
              To support phones with built-in IR blasters (such as Xiaomi,
              Poco, or older Samsung/Huawei models), this repository includes a
              Capacitor Android project with <code className="font-mono">AndroidIRBridge</code>.
              Build the APK via GitHub Actions or Android Studio, then either
              place it at <code className="font-mono">public/downloads/universal-ac-remote.apk</code>{" "}
              or set <code className="font-mono">NEXT_PUBLIC_APK_DOWNLOAD_URL</code>{" "}
              to enable direct download below:
            </p>
            <div className="pt-1">
              <ApkDownloadButton />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5 text-emerald-500" />
              Supported Wi-Fi AC Integrations
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Samsung SmartThings:</strong> Enter your SmartThings
                Device ID and Personal Access Token.
              </li>
              <li>
                <strong>Sensibo Cloud:</strong> Enter your Sensibo Pod ID and
                API Key to control almost any IR-based AC over Wi-Fi.
              </li>
              <li>
                <strong>Wi-Fi HTTP Bridge:</strong> Point to your local Home
                Assistant, ESPHome, or Broadlink/Tasmota HTTP bridge endpoint.
              </li>
            </ul>
            <div className="pt-2">
              <Link href="/devices/new">
                <Button size="sm">Configure a Device</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              Security & Honest Command Reporting
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
            <p>
              All manufacturer API tokens are encrypted at rest with AES-256-GCM.
              This application never simulates a successful command when no real
              control channel is available — every failure or hardware
              limitation is reported transparently and logged in Activity History.
            </p>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <HelpCircle className="h-4 w-4" />
          <span>Need to check server health? Visit </span>
          <Link href="/api/health" className="underline">
            /api/health
          </Link>
        </div>
      </div>
    </AppShell>
  );
}

