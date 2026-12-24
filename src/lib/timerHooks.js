import { useEffect, useState } from "react";

// Current time, refreshed every `ms` while active (for countdowns stored as timestamps)
export function useNow(active, ms = 500) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0); // the value from the last run may be stale
    const id = setInterval(tick, ms);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [active, ms]);
  return now;
}

// Keeps the screen on while active (walking on the pad, exercising on the floor).
// The browser drops the lock when the page is hidden, so it is taken again on return.
export function useWakeLock(active) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        if (document.visibilityState !== "visible") return;
        const l = await navigator.wakeLock.request("screen");
        if (cancelled) l.release();
        else lock = l;
      } catch {
        // Not allowed (battery saver etc.): the timers still work from timestamps
      }
    };
    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release().catch(() => {});
    };
  }, [active]);
}

export const vibrate = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // unsupported
  }
};

export const formatClock = (secs) => {
  const s = Math.max(0, Math.ceil(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
