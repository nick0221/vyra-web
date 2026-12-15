import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

const routes: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/design", priority: 0.8 },
  { path: "/configure", priority: 0.9 },
  { path: "/book", priority: 0.9 },
  { path: "/showrooms", priority: 0.6 },
  { path: "/contact", priority: 0.5 },
  { path: "/legal", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${site.url}${route.path}`,
    changeFrequency: "monthly",
    priority: route.priority,
  }));
}