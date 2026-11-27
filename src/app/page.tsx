import Link from "next/link";
import {
  Wind,
  Wifi,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  Cpu,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { CapabilityBanner } from "@/components/capability-banner";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center text-white shadow-sm">
              <Wind className="h-5 w-5" />
            </div>
            <span className="font-bold tracking-tight text-lg">
              Universal AC Remote
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/help" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">
                Help
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 md:pt-24 md:pb-20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/60 px-4 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            PWA Ready · Wi-Fi Integrations · Android IR Bridge Architecture
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1]">
            Smart Climate Control for{" "}
            <span className="bg-gradient-to-r from-sky-500 to-cyan-500 bg-clip-text text-transparent">
              Every Supported AC
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Manage Samsung, LG, Daikin, Mitsubishi Electric, Gree, Midea, and
            more from a single responsive interface — with transparent hardware
            capability detection and zero fake signals.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/register">
              <Button size="lg" className="rounded-2xl">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="rounded-2xl">
                Open Dashboard
              </Button>
            </Link>
          </div>

          <div className="max-w-3xl mx-auto pt-8 text-left">
            <CapabilityBanner />
          </div>
        </section>

        {/* Feature Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Wifi,
              title: "Wi-Fi AC Adapters",
              desc: "Connect SmartThings, Sensibo, or local Home Assistant / ESPHome HTTP bridges with AES-256-GCM encrypted token storage.",
            },
            {
              icon: Smartphone,
              title: "Native IR Bridge Ready",
              desc: "Honest browser capability detection plus a ready-to-wire AndroidIRBridge interface for phones with built-in IR blasters.",
            },
            {
              icon: Cpu,
              title: "14+ AC Brands",
              desc: "Model-specific remote layouts that only show features (Cool, Heat, Dry, Turbo, Swing, Sleep) your AC actually supports.",
            },
            {
              icon: Clock,
              title: "Schedules & Logs",
              desc: "Create room automations, pin favorite remotes, and audit every dispatched or failed command in Activity History.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardContent className="p-6 space-y-3">
                  <div className="h-10 w-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-base">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-sky-500" />
            <span>Universal AC Remote · Production-Grade Smart Home PWA</span>
          </div>
          <div className="flex gap-4">
            <Link href="/help" className="hover:underline">
              Hardware & IR Compatibility
            </Link>
            <Link href="/login" className="hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
