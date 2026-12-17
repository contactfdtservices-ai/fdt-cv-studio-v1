"use client";

import { useEffect } from "react";

export default function EnregistrerSw() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // L'app fonctionne sans service worker ; seule l'installation serait indisponible.
      });
    }
  }, []);
  return null;
}
