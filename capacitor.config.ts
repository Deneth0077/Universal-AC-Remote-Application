import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.universalac.remote",
  appName: "Universal AC Remote",
  webDir: "public",
  server: {
    // Point this to your deployed Vercel URL (or local LAN IP during dev, e.g. http://192.168.1.10:3000)
    url:
      process.env.CAPACITOR_SERVER_URL ||
      "https://universal-ac-remote-application.vercel.app",
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;

