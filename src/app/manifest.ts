import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Universal AC Remote",
    short_name: "AC Remote",
    description:
      "Smart-home Universal AC Remote supporting Wi-Fi integrations and native Android IR bridge.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#090d16",
    theme_color: "#0284c7",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

