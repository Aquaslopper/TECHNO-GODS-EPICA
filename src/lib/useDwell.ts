import { useEffect, useRef, useState } from "react";

/**
 * Returns `wanted`, but never changes it more often than every `minMs`.
 * The dream names a new place in nearly every sentence, so without this the
 * pictures flicker; with it, each image is given time to be looked at.
 */
export function useDwell<T>(wanted: T, minMs: number): T {
  const [shown, setShown] = useState(wanted);
  const last = useRef(Date.now());

  useEffect(() => {
    if (Object.is(wanted, shown)) return;
    const wait = Math.max(0, minMs - (Date.now() - last.current));
    const t = window.setTimeout(() => {
      last.current = Date.now();
      setShown(wanted);
    }, wait);
    return () => window.clearTimeout(t);
  }, [wanted, shown, minMs]);

  return shown;
}
