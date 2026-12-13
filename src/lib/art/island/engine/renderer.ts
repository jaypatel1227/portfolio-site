import * as THREE from "three";
import { createFrameClock } from "./timing";

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" });
  // Shader log queries force a driver round trip on each program's first use.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  let pixelSize = 3, width = 1, height = 1;
  let raf = 0, running = false, prepared = false;
  const clock = createFrameClock();
  let update: (now: number, dt: number) => void = () => {};
  let frameRate = () => 60;
  function frame(now: number): void {
    raf = 0;
    const dt = clock.tick(now, frameRate());
    if (dt !== null) update(now, dt);
    if (running) raf = requestAnimationFrame(frame);
  }
  return {
    get info() { return renderer.info.render; },
    get memory() { return renderer.info.memory; },
    get resolution() { return { width: canvas.width, height: canvas.height, pixels: pixelSize }; },
    resize(w: number, h: number) {
      width = w; height = h;
    },
    setRunning(next: boolean, callback: typeof update, fps = () => 60) {
      running = next; update = callback; frameRate = fps;
      if (running && !raf) { clock.reset(performance.now()); raf = requestAnimationFrame(frame); }
      else if (!running && raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    render(scene: THREE.Scene, camera: THREE.Camera, pixels: number) {
      pixelSize = pixels;
      const w = Math.ceil(width / pixels), h = Math.ceil(height / pixels);
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
      if (!prepared) {
        // Queue visible programs together after animation/reveal setup, without
        // compiling hidden close-view effects or pre-update material variants.
        scene.traverseVisible((object) => {
          if ("material" in object) renderer.compile(object, camera, scene);
        });
        prepared = true;
      }
      renderer.render(scene, camera);
    },
    dispose() {
      running = false; cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}
