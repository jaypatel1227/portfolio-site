import { it } from "node:test";
import assert from "node:assert/strict";
import { random } from "../math.ts";
import { HOME, NOTE, stoneSpots, floraSpots } from "./layout.ts";
import { createWorld } from "./index.ts";
import { createPlayer } from "../player/controller.ts";
import { PLAYER, SEED } from "../config.ts";

void it("keeps layout generation deterministic and flora clear of blocked ground", () => {
  assert.deepEqual(stoneSpots(random(2026)), stoneSpots(random(2026)));
  assert.notDeepEqual(stoneSpots(random(2026)), stoneSpots(random(13)));
  const obstacles = [{ x: 0, z: 0, r: 6 }];
  const { flora, tufts } = floraSpots(random(2026), obstacles);
  assert.ok(tufts.length > 0 && flora.length > 0);
  assert.ok(tufts.every((p) => Math.hypot(p.x, p.z) >= 6.5));
  assert.deepEqual(floraSpots(random(2), [{ x: 0, z: 0, r: 100 }]), { flora: [], tufts: [] });
  assert.ok(Number.isFinite(HOME.x) && Number.isFinite(NOTE.z));
});

void it("blocks player movement through the picnic exhibit", () => {
  const document = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) };
  try {
    const world = createWorld(SEED);
    try {
      const player = createPlayer({ x: 6, z: 1.62 }, world.obstacles);
      player.move(0, 1, 0, false, 1);
      assert.ok(Math.abs(player.position.x - (9.45 - 1.2 - PLAYER.radius)) < 1e-9);
    } finally {
      world.dispose();
    }
  } finally {
    globalThis.document = document;
  }
});
