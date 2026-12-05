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
  const segments = 80;
  for (let i = 0; i < segments; i++) {
    const a = TRACK.length * i / segments, b = TRACK.length * (i + 1) / segments;
    for (const edge of [-w, w]) {
      const outerLip = edge * 0.86, inset = edge * 0.72, lip = h + 0.032;
      // Heavy industrial steel outer skirt with alternating bolted ribs.
      quad(vertex(a, edge, 0.01), vertex(b, edge, 0.01), vertex(b, edge, lip), vertex(a, edge, lip), i % 2 ? "#252a30" : "#3a4149");
      // Continuous painted Factorio turbo-green outer trim band + dark steel inner guide flange.
      quad(vertex(a, edge, lip), vertex(b, edge, lip), vertex(b, outerLip, lip), vertex(a, outerLip, lip), i % 4 === 0 ? "#47b52c" : "#62cf3c");
      quad(vertex(a, outerLip, lip), vertex(b, outerLip, lip), vertex(b, inset, lip), vertex(a, inset, lip), i % 2 ? "#4b535c" : "#363c44");
      quad(vertex(a, inset, lip), vertex(b, inset, lip), vertex(b, inset, h), vertex(a, inset, h), "#1e2228");
    }
    // Dark recessed steel track bed underneath the tightly packed interlocking belt plates.
    quad(vertex(a, -w * 0.72, h), vertex(b, -w * 0.72, h), vertex(b, w * 0.72, h), vertex(a, w * 0.72, h), "#20242a");
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));

  // Tightly packed Factorio Turbo Transport Belt steel slats with crisp centered double-chevron arrows.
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
      const outer = side * span, sweep = span * 0.62;
      for (const [x, z] of [[0,start],[outer,start-sweep],[outer,end-sweep],[0,start],[outer,end-sweep],[0,end]]) {
        outline.push(x, y, z); tones.push(shade.r, shade.g, shade.b);
      }
    }
  }
  // Interlocking gunmetal steel conveyor plate with beveled front lip and roller seam.
  plate(-0.095, 0.085, w * 0.70, 0.002, "#343a41");
  plate(-0.088, 0.068, w * 0.66, 0.004, "#464e57");
  plate(0.068, 0.088, w * 0.68, 0.005, "#606973");
  // Compact Factorio-style centered double-chevron turbo-green arrows with dark bevel backing.
  ribbon(-0.055, -0.012, w * 0.44, 0.007, "#1e5216");
  ribbon(-0.048, -0.016, w * 0.37, 0.009, "#5fd638");
  ribbon(0.008, 0.055, w * 0.44, 0.007, "#1e5216");
  ribbon(0.015, 0.050, w * 0.37, 0.009, "#78eb4b");
  ribbon(0.024, 0.044, w * 0.24, 0.011, "#c4ff8a");
  marker.setAttribute("position", new THREE.Float32BufferAttribute(outline, 3));
  marker.setAttribute("color", new THREE.Float32BufferAttribute(tones, 3));
  const marks = new THREE.InstancedMesh(marker, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 48);
  for (let i = 0; i < marks.count; i++) marks.setColorAt(i, shade.set(i % 2 ? "#eff5ec" : "#ffffff"));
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
