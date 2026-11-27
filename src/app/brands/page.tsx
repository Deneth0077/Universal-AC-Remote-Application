"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, Cpu } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrandsPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["brands", search],
    queryFn: async () => {
      const res = await fetch(
        `/api/brands${search ? `?q=${encodeURIComponent(search)}` : ""}`
      );
      if (!res.ok) throw new Error("Failed to load brands");
      return res.json();
    },
  });

  const brands: Array<{
    _id: string;
    name: string;
    slug: string;
    logo: string;
    description: string;
    supportedProtocols: string[];
    verificationNote: string;
  }> = data?.brands || [];

  return (
    <AppShell title="AC Brand Selection">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Browse supported AC manufacturers, inspect verified protocols, and
            select your model.
          </p>
          <div className="relative max-w-xs w-full">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <Input
              placeholder="Search brands..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        ) : brands.length === 0 ? (
          <Card className="p-10 text-center text-sm text-slate-500">
            No brands matched &ldquo;{search}&rdquo;.
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <Link key={brand._id} href={`/brands/${brand.slug}`}>
                <Card className="h-full hover:border-sky-400 dark:hover:border-sky-600 transition-colors cursor-pointer">
                  <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold text-xs flex items-center justify-center">
                            {brand.logo || brand.name.slice(0, 3).toUpperCase()}
                          </div>
                          <h3 className="font-semibold text-base">{brand.name}</h3>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {brand.description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1.5">
                        {brand.supportedProtocols.map((p) => (
                          <Badge key={p} variant="secondary" className="text-[10px]">
                            <Cpu className="h-2.5 w-2.5" />
                            {p}
                          </Badge>
                        ))}
                      </div>
                      {brand.verificationNote && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {brand.verificationNote}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

