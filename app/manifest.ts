import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Evans Jep",
    short_name: "Evans Jep",
    description: "Personal and founder platform.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0c0e0d",
    theme_color: "#0c0e0d",
    lang: "en",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }],
  };
}
