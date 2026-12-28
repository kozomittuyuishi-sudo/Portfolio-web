import * as THREE from 'three';

/**
 * Builds subtle volumetric light cones and spatial depth elements
 * along the 6-chamber corridor without distracting rectangular frame arches.
 */
export function buildGalleryEnvironment(
  scene: THREE.Scene,
  _pewterMat: THREE.Material,
  _obsidianMat: THREE.Material
) {
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // Subtle Volumetric Light Cones over key chamber centers
  const coneGeo = new THREE.ConeGeometry(3.2, 6.8, 32, 1, true);
  const coneMat = new THREE.MeshBasicMaterial({
    color: '#85283B',
    transparent: true,
    opacity: 0.035,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const chamberZs = [0, -18, -36, -56, -76, -96];
  chamberZs.forEach((z, idx) => {
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(idx === 0 ? 1.75 : 0.6, 2.2, z - 0.5);
    envGroup.add(cone);
  });

  return {
    dispose: () => {
      coneGeo.dispose();
      coneMat.dispose();
    },
  };
}
