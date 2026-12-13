"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Recarrega a lista a cada 10 s enquanto alguma importação está em andamento. */
export function RefreshWhileRunning({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 10_000);
    return () => clearInterval(timer);
  }, [active, router]);
  return null;
}
