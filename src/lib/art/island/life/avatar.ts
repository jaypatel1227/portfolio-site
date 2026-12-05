import type * as THREE from "three";
import { createIdlePose } from "./behavior";
import type { AnimationSystem, Frame } from "./types";

interface AvatarParts {
  head: THREE.Object3D;
  arms: readonly [THREE.Object3D, THREE.Object3D];
  legs: readonly [THREE.Object3D, THREE.Object3D];
}

export function createAvatar(walker: THREE.Object3D, parts: AvatarParts): AnimationSystem {
  const idle = createIdlePose(), baseY = walker.scale.y;
  let phase = 0, walking = 0, pitch = 0;
  return { update({ time, motion, dt }: Frame) {
    const pose = idle.update(time, motion, dt);
    const target = Math.min(1, motion / 2);
    const blend = dt === 0 ? 1 : 1 - Math.exp(-dt * 12);
    walking += (target - walking) * blend;
    const sprint = Math.max(0, Math.min(1, (motion - 3.3) / 2));
    pitch += (walking * (0.055 + sprint * 0.095) - pitch) * blend;
    phase = (phase + motion * dt * 3.1) % (Math.PI * 2);
    const swing = Math.sin(phase) * 0.65 * walking, sway = Math.sin(time * 1.5) * 0.035 * (1 - walking);
    const flare = (0.025 + sprint * 0.065) * walking;
    parts.head.rotation.y = pose.turn;
    parts.head.rotation.x = Math.abs(Math.sin(phase)) * 0.04 * walking;
    parts.arms[0].rotation.x = swing + sway; parts.arms[1].rotation.x = -swing - sway;
    parts.arms[0].rotation.z = -0.025 - sway - flare; parts.arms[1].rotation.z = 0.025 + sway + flare;
    parts.legs[0].rotation.x = -swing; parts.legs[1].rotation.x = swing;
    walker.scale.y = baseY * pose.breath;
    walker.rotation.x = pitch;
    walker.rotation.z = pose.lean + Math.cos(phase) * 0.04 * walking;
  } };
}
