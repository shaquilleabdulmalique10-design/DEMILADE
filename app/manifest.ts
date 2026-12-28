import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Demilade is ONE", short_name: "Demilade", start_url: "/", display: "fullscreen", orientation: "landscape", background_color: "#0d1238", theme_color: "#0d1238", icons: [] };
}
