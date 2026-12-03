import * as THREE from "three";
import { TRACK, trackPoint } from "./circuit";

export function addConveyor(scene: THREE.Scene) {
  const positions: number[] = [], colors: number[] = [];
  const shade = new THREE.Color(), w = TRACK.halfWidth, h = TRACK.height;
  type Vertex = [number, number, number];
  function vertex(s: number, offset: number, y: number): Vertex {
    const p = trackPoint(s, offset); return [p.x, y, p.z];
  }
  function quad(a: Vertex, b: Vertex, c: Vertex, d: Vertex, ink: string) {
    shade.set(ink);
    for (const p of [a, b, c, a, c, d]) { positions.push(...p); colors.push(shade.r, shade.g, shade.b); }
  }
  const segments = 72;
  for (let i = 0; i < segments; i++) {
    const a = TRACK.length * i / segments, b = TRACK.length * (i + 1) / segments;
    for (const edge of [-w, w]) {
      const inset = edge * 0.76, lip = h + 0.028;
      // Heavy riveted steel side skirts and Factorio turbo-green bumper accents.
      quad(vertex(a, edge, 0.01), vertex(b, edge, 0.01), vertex(b, edge, lip), vertex(a, edge, lip), i % 3 ? "#2b3036" : "#444c54");
      quad(vertex(a, edge, lip), vertex(b, edge, lip), vertex(b, inset, lip), vertex(a, inset, lip),
        i % 4 === 0 ? "#57c234" : i % 4 === 2 ? "#353c43" : "#677078");
      quad(vertex(a, inset, lip), vertex(b, inset, lip), vertex(b, inset, h), vertex(a, inset, h), "#23282e");
    }
    // Slatted metallic roller bed underneath the moving tread plates.
    quad(vertex(a, -w * 0.76, h), vertex(b, -w * 0.76, h), vertex(b, w * 0.76, h), vertex(a, w * 0.76, h),
      i % 2 ? "#33383e" : "#464c52");
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));

  // Articulated Factorio Turbo Transport Belt plates with crisp bright-green directional chevrons.
  const marker = new THREE.BufferGeometry(), outline: number[] = [], tones: number[] = [];
  function plate(z0: number, z1: number, span: number, y: number, ink: string) {
    shade.set(ink);
    for (const [x, z] of [[-span, z0], [span, z0], [span, z1], [-span, z0], [span, z1], [-span, z1]]) {
      outline.push(x, y, z); tones.push(shade.r, shade.g, shade.b);
    }
  }
  function ribbon(start: number, end: number, span: number, y: number, ink: string) {
    shade.set(ink);
    for (const side of [-1, 1]) {
      const outer = side * span, sweep = span * 0.56;
      for (const [x, z] of [[0,start],[outer,start-sweep],[outer,end-sweep],[0,start],[outer,end-sweep],[0,end]]) {
        outline.push(x, y, z); tones.push(shade.r, shade.g, shade.b);
      }
    }
  }
  // Ribbed dark steel conveyor slat + specular metal edge + double turbo-green chevron.
  plate(-0.06, 0.11, w * 0.72, 0.001, "#3b4148");
  plate(0.085, 0.112, w * 0.70, 0.004, "#677078");
  ribbon(-0.02, 0.045, w * 0.56, 0.007, "#2c7a1f");
  ribbon(0.0, 0.052, w * 0.46, 0.010, "#66d93b");
  ribbon(0.032, 0.072, w * 0.28, 0.012, "#b5ff7a");
  marker.setAttribute("position", new THREE.Float32BufferAttribute(outline, 3));
  marker.setAttribute("color", new THREE.Float32BufferAttribute(tones, 3));
  const marks = new THREE.InstancedMesh(marker, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 40);
  for (let i = 0; i < marks.count; i++) marks.setColorAt(i, shade.set(i % 2 ? "#e8f2e4" : "#ffffff"));
  marks.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(marks);
  const pose = new THREE.Object3D();
  function paint(s: number) {
    for (let i = 0; i < marks.count; i++) {
      const along = s + i * TRACK.length / marks.count, at = trackPoint(along), next = trackPoint(along + 0.001);
      pose.position.set(at.x, h + 0.003, at.z); pose.rotation.y = Math.atan2(next.x - at.x, next.z - at.z);
      pose.updateMatrix(); marks.setMatrixAt(i, pose.matrix);
    }
    marks.instanceMatrix.needsUpdate = true;
  }
  paint(0); marks.computeBoundingSphere();
  marks.boundingSphere!.radius += TRACK.length / marks.count;
  let travel = 0;
  return (dt: number) => {
    if (!dt) return;
    travel = (travel + TRACK.speed * dt) % TRACK.length; paint(travel);
  };
}
