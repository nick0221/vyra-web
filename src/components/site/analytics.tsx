"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fires one anonymous page view per navigation. Honours Do Not Track and stays
 * out of the internal admin inbox.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (navigator.doNotTrack === "1") return;
    if (pathname.startsWith("/admin")) return;

    void fetch("/api/analytics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {
      // Analytics must never affect the page.
    });
  }, [pathname]);

  return null;
}