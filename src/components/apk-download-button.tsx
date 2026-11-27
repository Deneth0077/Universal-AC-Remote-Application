"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Download, Smartphone, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ApkDownloadButton({ compact = false }: { compact?: boolean }) {
  const { data } = useQuery({
    queryKey: ["apk-status"],
    queryFn: async () => {
      const res = await fetch("/api/apk-status");
      if (!res.ok) return { available: false, downloadUrl: null };
      return res.json();
    },
  });

  const available = Boolean(data?.available && data?.downloadUrl);

  if (available) {
    return (
      <a
        href={data.downloadUrl}
        download="universal-ac-remote.apk"
        className="inline-block"
      >
        <Button size={compact ? "sm" : "default"} className="rounded-xl">
          <Download className="h-4 w-4" />
          Download Android APK
        </Button>
      </a>
    );
  }

  return (
    <Link href="/help#apk" className="inline-block">
      <Button
        variant="outline"
        size={compact ? "sm" : "default"}
        className="rounded-xl"
      >
        <Smartphone className="h-4 w-4" />
        Android IR APK (Setup Guide)
        <ExternalLink className="h-3.5 w-3.5 opacity-60" />
      </Button>
    </Link>
  );
}

