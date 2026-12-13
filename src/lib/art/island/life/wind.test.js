import { it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { createWind } from "./wind.ts";

void it("shares one plant shader without sharing species-specific sway or brush settings", () => {
  const meshes = Array.from({ length: 3 }, () => new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 1));
  const wind = createWind({ pines: meshes[0], oak: meshes[1], grass: meshes[2] });
  const shaders = meshes.map((mesh) => {
    const shader = { uniforms: {}, vertexShader: "#include <begin_vertex>" };
    mesh.material.onBeforeCompile(shader);
    return shader;
  });
  assert.equal(new Set(meshes.map(mesh => mesh.material.customProgramCacheKey())).size, 1);
  assert.equal(new Set(shaders.map(shader => shader.vertexShader)).size, 1);
  assert.deepEqual(shaders.map(shader => shader.uniforms.stackWind.value.toArray()), [[47, 2.2, 3.2, 2.5], [83, 1.1, 3.2, 2.5], [11, 2.4, 1.6, 9]]);
  assert.notEqual(shaders[0].uniforms.stackWind, shaders[1].uniforms.stackWind);
  wind.update({ time: 40, player: { x: 2, z: 3 }, motion: 0, dt: 0 });
  for (const shader of shaders) {
    assert.equal(shader.uniforms.stackTime.value, 40);
    assert.deepEqual(shader.uniforms.stackActor.value.toArray(), [2, 3, 0]);
  }
  wind.update({ time: 41, player: { x: 3, z: 4 }, motion: 1, dt: 1 / 60 });
  for (const shader of shaders) {
    assert.equal(shader.uniforms.stackTime.value, 41);
    assert.equal(shader.uniforms.stackActor.value.x, 3);
    assert.equal(shader.uniforms.stackActor.value.y, 4);
    assert.ok(shader.uniforms.stackActor.value.z > 0);
  }
});
