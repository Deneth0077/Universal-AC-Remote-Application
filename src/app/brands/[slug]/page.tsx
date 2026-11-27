"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrandModelsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const { data, isLoading } = useQuery({
    queryKey: ["brand-models", slug],
    queryFn: async () => {
      const res = await fetch(`/api/brands/${slug}/models`);
      if (!res.ok) throw new Error("Failed to load models");
      return res.json();
    },
  });

  const brand = data?.brand;
  const models: Array<{
    _id: string;
    modelName: string;
    modelNumber: string;
    protocol: string;
    verified: boolean;
    supportedFeatures: {
      modes: string[];
      fanSpeeds: string[];
      minTempC: number;
      maxTempC: number;
      swing: boolean;
      sleep: boolean;
      turbo: boolean;
      timer: boolean;
    };
  }> = data?.models || [];

  return (
    <AppShell title={brand ? `${brand.name} Models` : "Model Selection"}>
      <div className="space-y-6">
        <Link href="/brands">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            All Brands
          </Button>
        </Link>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : !brand ? (
          <Card className="p-8 text-center text-sm text-slate-500">
            Brand not found.
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{brand.name}</CardTitle>
                <CardDescription>{brand.description}</CardDescription>
              </CardHeader>
              {brand.verificationNote && (
                <CardContent>
                  <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-xl p-3 border border-amber-200 dark:border-amber-900/60">
                    {brand.verificationNote}
                  </p>
                </CardContent>
              )}
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              {models.map((m) => (
                <Card key={m._id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-base">{m.modelName}</h3>
                        <p className="text-xs text-slate-500 font-mono">
                          {m.modelNumber} · {m.protocol}
                        </p>
                      </div>
                      <Badge variant={m.verified ? "success" : "warning"}>
                        {m.verified ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Verified
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3 w-3" /> Community Profile
                          </>
                        )}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <Badge variant="secondary">
                        {m.supportedFeatures.minTempC}°C –{" "}
                        {m.supportedFeatures.maxTempC}°C
                      </Badge>
                      {m.supportedFeatures.modes.map((mode) => (
                        <Badge key={mode} variant="secondary" className="capitalize">
                          {mode}
                        </Badge>
                      ))}
                      {m.supportedFeatures.turbo && (
                        <Badge variant="default">Turbo</Badge>
                      )}
                      {m.supportedFeatures.swing && (
                        <Badge variant="default">Swing</Badge>
                      )}
                    </div>

                    <Link
                      href={`/devices/new?brand=${brand.slug}&model=${m._id}`}
                      className="block"
                    >
                      <Button className="w-full" size="sm">
                        Configure Compatible Remote
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

