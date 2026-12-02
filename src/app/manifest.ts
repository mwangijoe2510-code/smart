import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "SMART B HAIR CLINIC", short_name: "Smart B", start_url: "/", display: "standalone", background_color: "#0a0a0a", theme_color: "#0a0a0a", icons: [{ src: "/logo.png", sizes: "720x720", type: "image/png" }] };
}
