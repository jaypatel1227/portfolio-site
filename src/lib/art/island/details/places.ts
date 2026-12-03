import { random } from "../math";

export function smallPlaces(seed: number) {
  const rng = random(seed + 819);
  return {
    mailbox: { x: 12.2, z: 1.2 },
    snail: { x: -10.4 + rng() * 0.4, z: -3.6 + rng() * 0.4 },
    cat: { x: 10.5, z: 2.14 },
    frog: { x: -10.2, z: 0.5 },
  };
}
