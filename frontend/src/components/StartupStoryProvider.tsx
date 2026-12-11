"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ReturnIQLoadingScreen } from "./loading/ReturnIQLoadingScreen";
import { API_BASE } from "@/lib/api";

interface StoryContextValue {
  openStory: () => void;
}

const StoryContext = createContext<StoryContextValue>({ openStory: () => {} });

export function useReturnIQStory() {
  return useContext(StoryContext);
}

export function StartupStoryProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(25);
  const [status, setStatus] = useState("Preparing RETURNIQ...");

  useEffect(() => {
    const seen = sessionStorage.getItem("returniq_story_seen");
    if (seen) return;

    // Show brief non-blocking startup initialization story once per session
    setVisible(true);
    setProgress(35);
    setStatus("Connecting to intelligence services...");

    let cancelled = false;
    const controller = new AbortController();
    const minTimer = setTimeout(() => {
      if (!cancelled) {
        setProgress(75);
        setStatus("Initialising the analysis environment...");
      }
    }, 450);

    fetch(`${API_BASE}/api/health`, { signal: controller.signal })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          setProgress(100);
          setStatus("Loading application components...");
        }
      });

    // Never block the user: auto-dismiss gracefully after 1.6s on fast loads
    const doneTimer = setTimeout(() => {
      if (!cancelled) {
        sessionStorage.setItem("returniq_story_seen", "1");
        setVisible(false);
      }
    }, 1600);

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(minTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const dismiss = () => {
    sessionStorage.setItem("returniq_story_seen", "1");
    setVisible(false);
  };

  const openStory = () => {
    setProgress(100);
    setStatus("Interactive Return Story · Ready");
    setVisible(true);
  };

  return (
    <StoryContext.Provider value={{ openStory }}>
      {visible && (
        <ReturnIQLoadingScreen
          variant="fullscreen"
          progress={progress}
          statusMessage={status}
          onDismiss={dismiss}
          autoAdvance
        />
      )}
      {children}
    </StoryContext.Provider>
  );
}
