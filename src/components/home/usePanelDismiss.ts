"use client";

import { useEffect, useRef } from "react";

/** Keep a mobile panel and its trigger together for outside clicks and Escape. */
export default function usePanelDismiss(active: boolean, panel: string, setOpen: (open: boolean) => void) {
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!trigger.current?.contains(event.target) && !event.target.closest(panel)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [active, panel, setOpen]);
  return trigger;
}
