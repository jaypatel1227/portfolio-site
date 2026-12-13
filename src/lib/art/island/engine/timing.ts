import { MAX_FRAME_DELTA } from "../config";

/** Rate-limit simulation and drawing, without slowing animation time. */
export function createFrameClock() {
  let grid = 0, last = 0;
  return {
    reset(now: number) { grid = last = now; },
    tick(now: number, fps: number): number | null {
      const interval = 1000 / fps, elapsed = now - grid;
      // Half a millisecond tolerates RAF timestamp rounding at exact boundaries.
      if (elapsed < interval - 0.5) return null;
      grid += Math.max(1, Math.floor((elapsed + 0.5) / interval)) * interval;
      const dt = Math.min(MAX_FRAME_DELTA, Math.max(0, (now - last) / 1000));
      last = now;
      return dt;
    },
  };
}
