import * as THREE from 'three';

/**
 * Chamber 02 — Identity: JARVIS-inspired Holographic Mechanical Globe
 * Features layered concentric mechanisms, central aperture, circuitry cage,
 * and mandatory continuous Blue -> Crimson/Red -> Blue colour transition.
 */
export function buildIdentityGlobe(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.set(1.45, 0.55, -18);
  scene.add(group);

  const coolBlue = new THREE.Color('#38BDF8');
  const crimsonRed = new THREE.Color('#E11D48');
  const activeColor = coolBlue.clone();

  const holoWireMat = new THREE.MeshBasicMaterial({
    color: activeColor,
    wireframe: true,
    transparent: true,
    opacity: 0.48,
  });

  const holoRingMat = new THREE.MeshStandardMaterial({
    color: activeColor,
    emissive: activeColor,
    emissiveIntensity: 1.4,
    metalness: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: activeColor,
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.9,
  });

  const darkMechMat = new THREE.MeshStandardMaterial({
    color: '#17191F',
    metalness: 0.92,
    roughness: 0.26,
  });

  // Central Aperture Core
  const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), coreMat);
  group.add(innerCore);

  // Outer Luminous Circuitry Sphere
  const outerCage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.52, 2), holoWireMat);
  group.add(outerCage);

  // Concentric Rotating Mechanical Gimbal Rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.024, 16, 96), holoRingMat);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.018, 16, 110), darkMechMat);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.014, 12, 120), holoRingMat);
  ringB.rotation.x = Math.PI / 3;
  ringC.rotation.y = Math.PI / 4;
  group.add(ringA, ringB, ringC);

  // Radial Mechanical Struts / Aperture Fins
  const strutGeo = new THREE.BoxGeometry(0.04, 0.55, 0.08);
  const strutGroup = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const strut = new THREE.Mesh(strutGeo, i % 2 === 0 ? holoRingMat : darkMechMat);
    strut.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 0);
    strut.rotation.z = angle + Math.PI / 2;
    strutGroup.add(strut);
  }
  group.add(strutGroup);

  // Surrounding Holographic Light
  const globeLight = new THREE.PointLight(activeColor, 14, 16, 1.4);
  globeLight.position.set(1.45, 0.55, -17.2);
  scene.add(globeLight);

  return {
    group,
    update: (elapsed: number, dt: number, reducedMotion: boolean) => {
      // Mandatory continuous Blue -> Red -> Blue sequence (10-second smooth cycle)
      const cycle = (Math.sin(elapsed * 0.628 - Math.PI / 2) + 1) * 0.5;
      activeColor.copy(coolBlue).lerp(crimsonRed, cycle);

      holoWireMat.color.copy(activeColor);
      holoRingMat.color.copy(activeColor);
      holoRingMat.emissive.copy(activeColor);
      coreMat.emissive.copy(activeColor);
      globeLight.color.copy(activeColor);
      globeLight.intensity = 12 + cycle * 6;

      if (!reducedMotion) {
        innerCore.rotation.y += dt * 0.45;
        outerCage.rotation.y -= dt * 0.16;
        outerCage.rotation.x = Math.sin(elapsed * 0.3) * 0.2;
        ringA.rotation.x += dt * 0.42;
        ringA.rotation.y += dt * 0.28;
        ringB.rotation.z -= dt * 0.32;
        ringC.rotation.x -= dt * 0.2;
        ringC.rotation.y += dt * 0.24;
        strutGroup.rotation.z += dt * 0.18;
      }
    },
  };
}
