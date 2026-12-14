"use client";

import { useEffect } from "react";

export default function ViewTracker({ uid }: { uid: string }) {
  useEffect(() => {
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid }),
      keepalive: true,
    }).catch(() => undefined);
  }, [uid]);

  return null;
}
