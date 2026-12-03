import * as THREE from "three";
import type { Obstacle, Point } from "../math";
import { bonfire, fieldKit, frinos, obol, parasol, placeSetting, plasmaBlade, stool, teleporter, teleporterWisps } from "../models/relics";
import { cardFan } from "../models/cards";
import { orrery } from "../models/orrery";
import type { Sculpture } from "../models/sculpt";
import { solidLayers } from "../voxel/solid";
import { approachReveal } from "../voxel/reveal-math";
import { advance } from "./work";

type Sculpt = () => Sculpture | Generator<void, Sculpture>;
type Motion = "orbit" | "flicker" | "hover" | "pulse" | "hop";
interface Exhibit extends Obstacle {
  make: Sculpt; accent?: Sculpt; scale: number; angle?: number; y?: number; motion?: Motion;
}
const exhibits: Exhibit[] = [
  { make: orrery, r: 1.86, x: -4.6, z: 13.6, scale: 0.038, motion: "orbit" },
  { make: bonfire, r: 0.56, x: 8.1, z: -6, scale: 0.043, motion: "flicker" },
  { make: plasmaBlade, r: 0.72, x: 7.2, z: 6.6, scale: 0.034, angle: 0.35, motion: "hover" },
  { make: teleporter, accent: teleporterWisps, r: 1.12, x: -11.3, z: -4.5, scale: 0.041, motion: "pulse" },
  { make: cardFan, r: 0.55, x: -5.2, z: 7.6, scale: 0.015, angle: 0.32 },
  { make: obol, r: 0.22, x: -9.8, z: 1.6, scale: 0.028, y: 0.14 },
  { make: frinos, r: 0.34, x: -8.2, z: 3.1, scale: 0.026, angle: 0.45, motion: "hop" },
  { make: fieldKit, r: 0.28, x: 9.76, z: 0.46, y: 0.88, scale: 0.022, angle: -0.18 },
  { make: placeSetting, r: 1.2, x: 9.45, z: 1.62, scale: 0.043, angle: -0.1 },
  { make: stool, r: 0.34, x: 9.2, z: 2.65, scale: 0.042, angle: -0.22 },
  { make: parasol, r: 0.46, x: -2.5, z: 9.2, scale: 0.028, angle: 0.4 },
];

export const exhibitFootprints: readonly Obstacle[] = exhibits;

function* buildParts(e: Exhibit) {
  const bake = function* (make: Sculpt) {
    const work = make();
    const { voxels, palette } = "voxels" in work ? work : yield* work;
    yield;
    return yield* solidLayers(voxels, palette);
  };
  const base = yield* bake(e.make);
  return { base, accent: e.accent ? yield* bake(e.accent) : null };
}

export function createCollection(scene: THREE.Scene) {
  const entries = exhibits.map((e) => ({ ...e, mesh: null as THREE.Mesh | null, moving: null as THREE.Mesh | null, work: null as ReturnType<typeof buildParts> | null, amount: 0 }));
  const near = (p: Point, e: Exhibit) => Math.hypot(p.x - e.x, p.z - e.z) < 9;
  let material: THREE.MeshBasicMaterial | undefined;
  return {
    pending(p: Point) { return entries.some((e) => !e.mesh && near(p, e)); },
    build(p: Point, end: number) {
      const e = entries.find((item) => !item.mesh && near(p, item));
      if (!e) return;
      e.work ??= buildParts(e);
      const step = advance(e.work, end);
      if (!step.done) return;
      e.work = null;
      material ??= new THREE.MeshBasicMaterial({ vertexColors: true });
      e.mesh = new THREE.Mesh(step.value.base, material);
      if (step.value.accent) {
        e.moving = new THREE.Mesh(step.value.accent, material);
        e.mesh.add(e.moving);
      }
      e.mesh.position.set(e.x, e.y ?? e.scale / 2, e.z);
      e.mesh.rotation.y = e.angle ?? 0; e.mesh.visible = false;
      scene.add(e.mesh);
    },
    update(amount: number, p: Point, dt: number, time: number) {
      for (const e of entries) if (e.mesh) {
        const target = near(p, e) ? amount : 0;
        if (e.amount === 0 && target === 0) continue;
        e.amount = approachReveal(e.amount, target, dt, 0.38);
        e.mesh.visible = e.amount > 0;
        const baseScale = e.amount * e.scale;
        e.mesh.scale.setScalar(baseScale);
        if (!e.mesh.visible) continue;
        const baseY = e.y ?? e.scale / 2;
        if (e.motion === "orbit") {
          e.mesh.rotation.y = (e.angle ?? 0) + time * 0.16;
        } else if (e.motion === "flicker") {
          const flutter = 1 + (Math.sin(time * 7.2) * 0.6 + Math.sin(time * 11.7) * 0.4) * 0.018;
          e.mesh.scale.y = baseScale * flutter;
        } else if (e.motion === "hover") {
          e.mesh.position.y = baseY + Math.sin(time * 2.1) * 0.022;
          e.mesh.rotation.z = Math.sin(time * 1.4) * 0.015;
        } else if (e.motion === "pulse") {
          const breath = 1 + Math.sin(time * 2.6) * 0.008;
          e.mesh.scale.set(baseScale * breath, baseScale * (2 - breath), baseScale * breath);
        } else if (e.motion === "hop") {
          const close = Math.hypot(p.x - e.x, p.z - e.z) < 3.2;
          const hop = close ? Math.max(0, Math.sin(time * 3.8)) * 0.22 : 0;
          e.mesh.position.y = baseY + hop;
        }
        if (e.moving) {
          e.moving.position.y = Math.sin(time * 1.9) * 1.4;
          e.moving.rotation.y = time * 0.42;
        }
      }
    },
  };
}
