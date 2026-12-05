import * as THREE from "three";
import type { Point } from "../math";
import { bakeLayers } from "./bake";
import { finish } from "./steps";
import type { VoxelModel } from "./grid";

export interface Spot extends Point { scale: number; y?: number; angle?: number; sy?: number }
export type StackMesh = THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
export type Batch = (model: VoxelModel, spots: Spot[], palette?: readonly string[]) => StackMesh;
export type BatchLayers = (...args: Parameters<Batch>) => Generator<void, StackMesh>;

export function createBatch(scene: THREE.Scene, palette: readonly string[]) {
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), position = new THREE.Vector3(), scale = new THREE.Vector3();
  const layers: BatchLayers = function* (voxels, spots, colors = palette) {
    const baked = yield* bakeLayers(voxels, colors);
    yield;
    const mesh = new THREE.InstancedMesh(baked.geometry, baked.material, spots.length);
    spots.forEach((spot, i) => {
      rotation.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, spot.angle ?? 0);
      matrix.compose(position.set(spot.x, spot.y ?? 0, spot.z), rotation, scale.set(spot.scale, spot.sy ?? spot.scale, spot.scale));
      mesh.setMatrixAt(i, matrix);
    });
    mesh.computeBoundingSphere(); scene.add(mesh);
    return mesh;
  };
  const batch: Batch = (...args) => finish(layers(...args));
  return Object.assign(batch, { layers });
}
