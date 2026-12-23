"use client";

import { useEffect, useState } from "react";
import { facestudioVProStepEnd, timeLeftUntil } from "@/lib/black-friday";

/**
 * "23 days left" until the current Nano FaceStudio V Pro launch price ends ($84.90 at the end of the
 * Black Friday sale, $94.90 on 24 January), from the viewer's clock. Filled in after mount and every minute, so a cached page never
 * shows a stale count; nothing once the launch price has ended.
 */
export function VProLaunchCountdown({ prefix = "" }: { prefix?: string }) {
  const [left, setLeft] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const end = facestudioVProStepEnd();
      setLeft(end ? timeLeftUntil(end.at) : null);
    };
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);

  if (!left) return null;
  return (
    <span>
      {prefix}
      {left}
    </span>
  );
}
