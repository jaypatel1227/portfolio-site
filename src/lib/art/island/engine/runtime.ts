import { createCamera, type RestFrame } from "../camera/controller";
import { pixelScale } from "../camera/zoom";
import { CAMERA, PLAYER, SEED, STILL_TIME } from "../config";
import { bindInput } from "../input";
import { createPlayer } from "../player/controller";
import { createWorld, HOME, NOTE } from "../world";
import { createRenderer } from "./renderer";

export type Phase = "rest" | "engaged" | "away" | "drifting";
interface Bridge { phase: (phase: Phase) => void; note: (visible: boolean) => void }

export function createRuntime(canvas: HTMLCanvasElement, bridge: Bridge, signal: AbortSignal) {
  const renderer = createRenderer(canvas), view = createCamera(), world = createWorld(SEED);
  view.camera.add(world.sky); world.scene.add(view.camera);
  const actor = createPlayer(HOME, world.obstacles), player = actor.position;
  let enabled = false, phase: Phase = "rest", width = innerWidth, height = innerHeight, pixels = 3;
  let returning = false, settling = 0, drawn = false;
  let smoothForward = 0, smoothStrafe = 0, displayFacing = Math.PI, bobBlend = 0, turnBank = 0;
  const setPhase = (next: Phase): void => { phase = next; bridge.phase(next); };
  const input = bindInput(canvas, {
    enabled: () => enabled,
    engaged: () => phase === "engaged" || phase === "away",
    engage(zooming = false) { returning = false; settling = 0; view.transition(1, zooming); if (phase === "rest" || phase === "drifting") setPhase("engaged"); },
    home() { if (phase !== "rest" && phase !== "drifting") returning = true; },
    orbit: (delta) => view.orbit(delta), magnify: (exponent) => view.magnify(exponent),
  }, signal);
  function draw(time: number, motion: number, dt: number): void {
    const vertical = view.update(dt, player, width, height);
    world.setView(view.camera);
    const floor = world.floorHeight(player);
    const movingTarget = Math.min(1.25, motion / PLAYER.speed);
    bobBlend += (movingTarget - bobBlend) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 14));
    const bob = Math.abs(Math.sin(actor.steps)) * PLAYER.bobHeight * bobBlend;
    const angleDiff = Math.atan2(Math.sin(actor.facing - displayFacing), Math.cos(actor.facing - displayFacing));
    const turnStep = dt === 0 ? angleDiff : angleDiff * (1 - Math.exp(-dt * 15));
    displayFacing += turnStep;
    const targetBank = dt > 0 && motion > 0.2 ? Math.max(-0.12, Math.min(0.12, angleDiff * 0.14)) : 0;
    turnBank += (targetBank - turnBank) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 10));
    world.walker.position.set(player.x, floor + bob, player.z);
    world.walker.rotation.y = displayFacing;
    world.shadow.position.set(player.x, floor + 0.05, player.z);
    world.shadow.scale.setScalar(1 - bob * 1.4);
    world.update(time, player, motion, dt, vertical, view.camera);
    world.walker.rotation.z += turnBank;
    bridge.note(enabled && !returning && Math.hypot(player.x - NOTE.x, player.z - NOTE.z) < PLAYER.noteDistance);
    pixels = pixelScale(vertical, width, pixels);
    renderer.render(world.scene, view.camera, pixels);
    drawn = true;
  }
  function frame(now: number, dt: number): void {
    let motion = 0;
    if (returning) {
      smoothForward = smoothStrafe = 0;
      motion = actor.runHome(dt);
      if (actor.atHome) {
        returning = false; settling = CAMERA.transitionSeconds;
        view.rotate(view.yaw + Math.atan2(Math.sin(CAMERA.homeYaw - view.yaw), Math.cos(CAMERA.homeYaw - view.yaw)));
        view.transition(0); setPhase("drifting");
      }
    } else if (phase === "drifting") {
      smoothForward = smoothStrafe = 0;
      settling -= dt;
      if (settling <= 0) { actor.reset(); displayFacing = actor.facing; setPhase("rest"); }
    } else {
      const axes = input.axes();
      view.orbit(axes.orbit * dt * CAMERA.orbitSpeed);
      if (axes.zoom) view.magnify(axes.zoom * dt * CAMERA.keyZoomSpeed);
      const accel = axes.forward || axes.strafe ? 16 : 11;
      const blend = 1 - Math.exp(-dt * accel);
      smoothForward += (axes.forward - smoothForward) * blend;
      smoothStrafe += (axes.strafe - smoothStrafe) * blend;
      if (Math.abs(smoothForward) < 0.015 && !axes.forward) smoothForward = 0;
      if (Math.abs(smoothStrafe) < 0.015 && !axes.strafe) smoothStrafe = 0;
      const mag = Math.hypot(smoothForward, smoothStrafe);
      if (mag > 0) {
        const clamped = Math.min(1, mag);
        motion = actor.move(smoothForward, smoothStrafe, view.yaw, axes.sprint, dt * clamped) * clamped;
      }
      const carry = world.carryDelta(player, dt);
      if (carry) actor.carry(carry);
      if (Math.hypot(player.x - HOME.x, player.z - HOME.z) > PLAYER.awayDistance && phase !== "away") setPhase("away");
    }
    draw(now / 1000, motion, dt);
  }
  return {
    reset(active: boolean) {
      enabled = active; input.clear(); returning = false; settling = 0;
      drawn = false;
      smoothForward = smoothStrafe = bobBlend = turnBank = 0;
      view.reset(); actor.reset(); displayFacing = actor.facing; setPhase("rest");
    },
    run(visible: boolean) { renderer.setRunning(enabled && visible, frame, () => phase === "rest" ? 30 : 60); },
    resize(w: number, h: number, rest: RestFrame) {
      width = w; height = h; renderer.resize(w, h); view.resize(rest);
      // Submit the initial frame now, not after the resting 30 fps timer.
      if (!enabled || !drawn) draw(enabled ? performance.now() / 1000 : STILL_TIME, 0, 0);
    },
    dispose() { renderer.dispose(); world.dispose(); },
    debug: {
      player,
      camera: view.camera,
      teleport(x: number, z: number) { player.x = x; player.z = z; setPhase("away"); },
      rotate(angle: number) { view.rotate(angle); },
      get yaw() { return view.yaw; }, get enabled() { return enabled; },
      get zoom() { return view.zoom; }, get vertical() { return view.vertical; },
      get detailCount() { return world.detailCount; }, get framing() { return view.framing; },
      get detailState() { return world.detailState; }, get resolution() { return renderer.resolution; },
      get renderInfo() { return renderer.info; }, get memory() { return renderer.memory; },
    },
  };
}
