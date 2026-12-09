"use client";

import { useEffect } from "react";
import { initPwaInstall } from "@/store/pwa-install";

export function ServiceWorkerRegister() {
  useEffect(() => {
    // Capture `beforeinstallprompt` as early as possible (root layout).
    const cleanup = initPwaInstall();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    }
    return cleanup;
  }, []);

  return null;
}
