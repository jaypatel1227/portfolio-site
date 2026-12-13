import { it } from "node:test";
import assert from "node:assert/strict";
import { createFrameClock } from "./timing.ts";

void it("draws 30 resting frames or 60 interactive frames per second across display rates", () => {
  for (const hz of [60, 120, 144]) for (const fps of [30, 60]) {
    const clock = createFrameClock();
    clock.reset(0);
    let frames = 0, time = 0;
    for (let tick = 1; tick <= hz * 10; tick++) {
      const dt = clock.tick(tick * 1000 / hz, fps);
      if (dt !== null) { frames++; time += dt; }
    }
    assert.ok(Math.abs(frames - fps * 10) <= 1, `${hz}hz / ${fps}fps: ${frames}`);
    assert.ok(Math.abs(time - 10) < 0.04);
  }
});

void it("switches cadence without losing elapsed time and clamps stalled frames", () => {
  const clock = createFrameClock();
  clock.reset(0);
  assert.equal(clock.tick(16.667, 30), null);
  assert.ok(Math.abs(clock.tick(33.333, 30) - 1 / 30) < 0.001);
  assert.ok(Math.abs(clock.tick(50, 60) - 1 / 60) < 0.001);
  assert.equal(clock.tick(5000, 60), 0.05);
  clock.reset(10000);
  assert.equal(clock.tick(10001, 30), null);
  assert.ok(Math.abs(clock.tick(10033.333, 30) - 1 / 30) < 0.001);
});
