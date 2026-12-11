"use client";

import { useEffect, useState } from "react";
import { ReturnIQLoadingScreen } from "./loading/ReturnIQLoadingScreen";
import { PageTransition } from "./loading/PageTransition";
import { API_BASE } from "@/lib/api";

export function StartupStoryProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [settling, setSettling] = useState(false);
  const [status, setStatus] = useState("Preparing RETURNIQ...");

  useEffect(() => {
    const seen = sessionStorage.getItem("returniq_init_seen");
    if (seen) return;

    setVisible(true);
    setStatus("Connecting to intelligence services...");

    let cancelled = false;
    const controller = new AbortController();

    const finish = () => {
      if (cancelled) return;
      setStatus("Preparing your workspace...");
      setSettling(true);
      setTimeout(() => {
        if (!cancelled) {
          sessionStorage.setItem("returniq_init_seen", "1");
          setVisible(false);
        }
      }, 420);
    };

    // Genuine backend readiness check with strict non-blocking 1.1s upper bound
    const maxTimer = setTimeout(finish, 1100);

    fetch(`${API_BASE}/api/health`, { signal: controller.signal })
      .then(() => {
        if (!cancelled) setStatus("Loading application components...");
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          clearTimeout(maxTimer);
          setTimeout(finish, 450);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(maxTimer);
    };
  }, []);

  const dismiss = () => {
    sessionStorage.setItem("returniq_init_seen", "1");
    setVisible(false);
  };

  return (
    <>
      <PageTransition />
      {visible && (
        <ReturnIQLoadingScreen
          variant="fullscreen"
          statusMessage={status}
          settling={settling}
          onDismiss={dismiss}
        />
      )}
      {children}
    </>
  );
}
