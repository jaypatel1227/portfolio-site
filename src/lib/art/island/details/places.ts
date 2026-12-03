import { random } from "../math";

export function smallPlaces(seed: number) {
  const rng = random(seed + 819);
  return {
    mailbox: { x: 12.2, z: 1.2 },
    snail: { x: -10.4, z: -3.6 },
    cat: { x: 10.5, z: 2.14 },
    frog: { x: -8.2, z: 3.1 },
    hiker: { x: -6.4 + rng() * 0.6, z: -9.5 + rng() * 0.5 },
  };
}
