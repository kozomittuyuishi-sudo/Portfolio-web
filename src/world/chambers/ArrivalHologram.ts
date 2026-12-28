import * as THREE from 'three';

const HOLO_SHELL_VERT = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HOLO_SHELL_FRAG = `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float fresnel = pow(1.0 - ndotv, 2.4);

    // Fine holographic latitude/longitude circuitry & scan lines
    float lat = abs(sin(vLocalPos.y * 18.0));
    float lon = abs(sin(atan(vLocalPos.z, vLocalPos.x) * 16.0));
    float grid = smoothstep(0.96, 0.995, lat) + smoothstep(0.965, 0.996, lon) * 0.65;

    // Animated vertical scan wave
    float scan = smoothstep(0.18, 0.0, abs(sin(vLocalPos.y * 1.6 - uTime * 0.9)));

    vec3 col = mix(uSecondary, uPrimary, fresnel * 0.75 + scan * 0.4);
    float alpha = clamp(fresnel * 0.48 + grid * 0.28 + scan * 0.22, 0.0, 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

const CORE_VERT = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CORE_FRAG = `
  uniform float uTime;
  uniform vec3 uCoreColor;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;

  void main() {
    float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float plasma = 0.5 + 0.5 * sin(vPos.x * 12.0 + uTime * 2.4) * cos(vPos.y * 12.0 - uTime * 1.9);
    float intensity = pow(ndotv, 1.3) * (0.85 + 0.35 * plasma);
    vec3 col = mix(uCoreColor, vec3(1.0, 0.88, 0.86), intensity * 0.7);
    gl_FragColor = vec4(col, 0.92);
  }
`;

/**
 * Chamber 01 — Arrival: Substantial JARVIS-inspired Holographic Intelligence Projection
 * Multi-layered mechanical sphere with custom GLSL Fresnel/circuitry shells,
 * concentric orbital mechanisms, radial filaments, moving energy pulses, and volumetric core.
 */
export function buildArrivalHologram(scene: THREE.Scene) {
  const group = new THREE.Group();
  // Large and visually dominant on the RIGHT side of Arrival
  group.position.set(1.75, 0.48, -0.5);
  scene.add(group);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const rubyColor = new THREE.Color('#E11D48');
  const warmPearl = new THREE.Color('#F3E8E2');
  const coolCyan = new THREE.Color('#38BDF8');

  // 1. Defined Central Energy Core + Inner Aperture Cage
  const coreMat = track(
    new THREE.ShaderMaterial({
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uCoreColor: { value: rubyColor },
      },
    })
  );
  const coreMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 48, 48)), coreMat);
  group.add(coreMesh);

  const coreHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FB7185',
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const coreHalo = new THREE.Mesh(track(new THREE.SphereGeometry(0.64, 32, 32)), coreHaloMat);
  group.add(coreHalo);

  const apertureCage = new THREE.Mesh(
    track(new THREE.IcosahedronGeometry(0.76, 2)),
    track(
      new THREE.MeshBasicMaterial({
        color: '#E5E0DC',
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      })
    )
  );
  group.add(apertureCage);

  // 2. Translucent Holographic Shader Shells (Inner & Outer)
  const innerShellMat = track(
    new THREE.ShaderMaterial({
      vertexShader: HOLO_SHELL_VERT,
      fragmentShader: HOLO_SHELL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPrimary: { value: rubyColor },
        uSecondary: { value: coolCyan },
      },
    })
  );
  const innerShell = new THREE.Mesh(track(new THREE.SphereGeometry(1.38, 64, 64)), innerShellMat);
  group.add(innerShell);

  const outerShellMat = track(
    new THREE.ShaderMaterial({
      vertexShader: HOLO_SHELL_VERT,
      fragmentShader: HOLO_SHELL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPrimary: { value: warmPearl },
        uSecondary: { value: rubyColor },
      },
    })
  );
  const outerShell = new THREE.Mesh(track(new THREE.SphereGeometry(2.02, 64, 64)), outerShellMat);
  group.add(outerShell);

  // 3. Intricate Concentric Mechanical Orbital Mechanisms & Segmented Arcs
  const mechMat = track(
    new THREE.MeshStandardMaterial({
      color: '#92949B',
      emissive: '#351018',
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.22,
    })
  );

  const holoRingMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FB7185',
      transparent: true,
      opacity: 0.72,
    })
  );

  const cyanRingMat = track(
    new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      transparent: true,
      opacity: 0.48,
    })
  );

  const orbitalLayers: { mesh: THREE.Object3D; speedX: number; speedY: number; speedZ: number }[] = [];

  const addOrbitalRing = (
    radius: number,
    tube: number,
    arc: number,
    mat: THREE.Material,
    rot: [number, number, number],
    speeds: [number, number, number]
  ) => {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(radius, tube, 16, 128, arc)), mat);
    ring.rotation.set(rot[0], rot[1], rot[2]);
    group.add(ring);
    orbitalLayers.push({ mesh: ring, speedX: speeds[0], speedY: speeds[1], speedZ: speeds[2] });
    return ring;
  };

  // Concentric full & segmented mechanical rings
  addOrbitalRing(1.06, 0.016, Math.PI * 2, mechMat, [Math.PI / 3, 0.2, 0], [0.22, 0.35, 0.1]);
  addOrbitalRing(1.24, 0.012, Math.PI * 1.45, holoRingMat, [-Math.PI / 4, 0.5, 0.3], [-0.18, 0.28, -0.22]);
  addOrbitalRing(1.56, 0.018, Math.PI * 2, mechMat, [Math.PI / 2.2, -0.35, 0.4], [0.12, -0.24, 0.16]);
  addOrbitalRing(1.72, 0.01, Math.PI * 1.2, cyanRingMat, [0.4, Math.PI / 3, -0.2], [0.25, 0.16, -0.28]);
  addOrbitalRing(1.88, 0.02, Math.PI * 1.65, holoRingMat, [-0.5, -0.4, Math.PI / 5], [-0.14, 0.2, 0.15]);
  addOrbitalRing(2.14, 0.014, Math.PI * 2, mechMat, [0.15, 0.1, 0], [0.06, -0.15, 0.09]);

  // Precision Dial Tick Ring around equator
  const tickGroup = new THREE.Group();
  const tickGeo = track(new THREE.BoxGeometry(0.016, 0.09, 0.016));
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 4 === 0 ? holoRingMat : mechMat);
    tick.position.set(Math.cos(a) * 1.96, 0, Math.sin(a) * 1.96);
    tick.rotation.y = -a;
    tickGroup.add(tick);
  }
  tickGroup.rotation.x = 0.28;
  group.add(tickGroup);
  orbitalLayers.push({ mesh: tickGroup, speedX: 0, speedY: 0.18, speedZ: 0.04 });

  // 4. Radial Structures & Fine Illuminated Circuitry Pathways
  const radialGroup = new THREE.Group();
  const spokeGeo = track(new THREE.CylinderGeometry(0.005, 0.009, 1.35, 6));
  const spokeMat = track(
    new THREE.MeshBasicMaterial({
      color: '#E11D48',
      transparent: true,
      opacity: 0.32,
    })
  );

  for (let i = 0; i < 28; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta)
    ).normalize();

    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.position.copy(dir.clone().multiplyScalar(1.12));
    spoke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    radialGroup.add(spoke);
  }
  group.add(radialGroup);

  // Moving Energy Pulses along 6 Orbital Circuitry Curves
  const pulseCurves: THREE.CatmullRomCurve3[] = [];
  const pulses: THREE.Mesh[] = [];
  const pulseGeo = track(new THREE.SphereGeometry(0.036, 10, 10));
  const pulseMat = track(new THREE.MeshBasicMaterial({ color: '#FDA4AF' }));

  for (let c = 0; c < 6; c++) {
    const pts: THREE.Vector3[] = [];
    const radius = 1.15 + (c % 3) * 0.34;
    const tiltX = (c - 2.5) * 0.45;
    const tiltZ = c * 0.52;
    for (let s = 0; s <= 32; s++) {
      const a = (s / 32) * Math.PI * 2;
      const p = new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      p.applyEuler(new THREE.Euler(tiltX, 0, tiltZ));
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    pulseCurves.push(curve);

    const pathLine = new THREE.Line(
      track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(64))),
      track(
        new THREE.LineBasicMaterial({
          color: c % 2 === 0 ? '#E11D48' : '#38BDF8',
          transparent: true,
          opacity: 0.25,
        })
      )
    );
    group.add(pathLine);

    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    group.add(pulse);
    pulses.push(pulse);
  }

  // 5. Subtle Volumetric Particle Shell
  const pCount = 160;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 1.4 + Math.random() * 1.1;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.cos(phi);
    pPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const pGeo = track(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleShell = new THREE.Points(
    pGeo,
    track(
      new THREE.PointsMaterial({
        color: '#E5E0DC',
        size: 0.028,
        transparent: true,
        opacity: 0.55,
      })
    )
  );
  group.add(particleShell);

  // Controlled Volumetric Illumination
  const holoPointLight = new THREE.PointLight('#E11D48', 18, 14, 1.4);
  holoPointLight.position.set(1.75, 0.48, -0.2);
  scene.add(holoPointLight);

  const rimCyanLight = new THREE.PointLight('#38BDF8', 8, 12, 1.4);
  rimCyanLight.position.set(3.2, 2.2, 1.2);
  scene.add(rimCyanLight);

  return {
    group,
    update: (elapsed: number, dt: number, pointerX: number, pointerY: number, dragRotY: number, reducedMotion: boolean) => {
      coreMat.uniforms.uTime.value = elapsed;
      innerShellMat.uniforms.uTime.value = elapsed;
      outerShellMat.uniforms.uTime.value = elapsed;

      if (!reducedMotion) {
        const pulseBeat = 1 + Math.sin(elapsed * 2.4) * 0.06;
        coreMesh.scale.setScalar(pulseBeat);
        coreHalo.scale.setScalar(1 + Math.sin(elapsed * 2.4 - 0.6) * 0.12);
        holoPointLight.intensity = 16 + Math.sin(elapsed * 2.4) * 4;

        apertureCage.rotation.y += dt * 0.32;
        apertureCage.rotation.x -= dt * 0.18;
        radialGroup.rotation.y -= dt * 0.08;
        particleShell.rotation.y += dt * 0.06;

        orbitalLayers.forEach((layer) => {
          layer.mesh.rotation.x += dt * layer.speedX;
          layer.mesh.rotation.y += dt * layer.speedY;
          layer.mesh.rotation.z += dt * layer.speedZ;
        });

        pulses.forEach((pulse, idx) => {
          const t = (elapsed * 0.24 + idx * 0.17) % 1;
          pulseCurves[idx].getPointAt(t, pulse.position);
        });
      }

      // Mouse-responsive depth & drag-to-orbit orientation
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, dragRotY + pointerX * 0.32, 0.06);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -pointerY * 0.18, 0.06);
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
