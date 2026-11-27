import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  const externalUrl = process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL?.trim();
  if (externalUrl) {
    return NextResponse.json({
      available: true,
      downloadUrl: externalUrl,
      source: "external",
    });
  }

  const localApkPath = path.join(
    process.cwd(),
    "public",
    "downloads",
    "universal-ac-remote.apk"
  );
  if (fs.existsSync(localApkPath)) {
    return NextResponse.json({
      available: true,
      downloadUrl: "/downloads/universal-ac-remote.apk",
      source: "local",
    });
  }

  return NextResponse.json({
    available: false,
    downloadUrl: null,
    source: null,
  });
}

