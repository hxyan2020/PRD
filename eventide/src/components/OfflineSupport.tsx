"use client";

import { useEffect, useState } from "react";
import { isBrowserOffline, pendingMutationCount } from "@/lib/offline-journal";
import { useDuskline } from "./DusklineProvider";

export function OfflineSupport() {
  const { refresh } = useDuskline();
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        // Install can fail in unsupported contexts; edits still queue in localStorage.
      });
    }

    const sync = () => {
      setOffline(isBrowserOffline());
      setPending(pendingMutationCount());
    };
    const onOnline = () => {
      sync();
      void refresh();
    };
    sync();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", sync);
    const id = window.setInterval(sync, 4000);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", sync);
      window.clearInterval(id);
    };
  }, [refresh]);

  if (!offline && pending === 0) return null;

  return (
    <div className="offline-banner" role="status">
      {offline
        ? pending > 0
          ? `Offline · ${pending} edit${pending === 1 ? "" : "s"} waiting to sync`
          : "Offline · you can still edit; changes save on this device"
        : `${pending} offline edit${pending === 1 ? "" : "s"} syncing…`}
    </div>
  );
}
