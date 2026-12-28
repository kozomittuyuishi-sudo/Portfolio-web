import * as THREE from 'three';

export interface RoadmapStep {
  id: string;
  code: string;
  title: string;
  meta: string;
  description: string;
  /** Normalized t position along the organic CatmullRomCurve3 (0..1). */
  t: number;
}

export const PROBLEM_ROADMAP_STEPS: RoadmapStep[] = [
  {
    id: 'channel',
    code: '01',
    title: 'Choose a channel',
    meta: 'STEP 01 · ENTRYPOINT',
    description: 'Select email, GitHub, or copy the address below to initiate contact.',
    t: 0.204,
  },
  {
    id: 'problem',
    code: '02',
    title: 'Leave your problem',
    meta: 'STEP 02 · PROBLEM STATEMENT',
    description: 'Outline the engineering challenge, system idea, or product problem you want solved.',
    t: 0.401,
  },
  {
    id: 'dispatch',
    code: '03',
    title: 'Send your inquiry',
    meta: 'STEP 03 · TRANSMISSION',
    description: 'Open your chosen communication channel and dispatch your brief directly.',
    t: 0.601,
  },
  {
    id: 'dialogue',
    code: '04',
    title: 'Start a conversation',
    meta: 'STEP 04 · COLLABORATION',
    description: 'Continue the dialogue and shape the architecture together — no fixed end.',
    t: 0.792,
  },
];

const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const BEAM_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform float uActiveT;
  uniform float uHasActive;
  uniform float uTime;
  uniform float uIsOuter;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float t = vUv.x;
    if (t > uProgress) discard;

    // Volumetric beam-of-light Fresnel falloff (bright center, soft outer halo)
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float radial = pow(ndotv, uIsOuter > 0.5 ? 2.1 : 0.65);

    // Luminous construction head while drawing
    float headDist = abs(t - uProgress);
    float drawHead = smoothstep(0.04, 0.0, headDist) * step(uProgress, 0.995);

    // Ongoing light surge traveling along the constructed beam
    float sig = fract(uTime * 0.24);
    float sigGlow = exp(-pow((t - sig) * 16.0, 2.0)) * smoothstep(0.85, 1.0, uProgress);

    // Highlight segment near active/hovered roadmap node
    float segHighlight = exp(-pow((t - uActiveT) * 11.0, 2.0)) * uHasActive;

    // Ongoing trajectory fade at the far open end (no terminal destination)
    float openEndFade = 1.0 - smoothstep(0.85, 1.0, t);

    // Match background JARVIS core: cool holographic blue/pearl inner light + crimson-bordeaux accent
    vec3 jarvisBlue = vec3(0.45, 0.74, 1.0);   // #73BDFF
    vec3 pearl = vec3(0.92, 0.94, 0.98);       // luminous white-blue core
    vec3 crimson = vec3(0.882, 0.114, 0.282);  // #E11D48

    float pulseMix = 0.5 + 0.5 * sin(uTime * 0.45 - t * 3.0);
    vec3 beamTint = mix(jarvisBlue, crimson, pulseMix * 0.35 + segHighlight * 0.55);
    vec3 col = mix(beamTint, pearl, (uIsOuter > 0.5 ? 0.22 : 0.78) + drawHead * 0.45 + sigGlow * 0.45);

    float baseAlpha = uIsOuter > 0.5 ? 0.34 : 0.84;
    float alpha = radial * (baseAlpha + segHighlight * 0.32 + drawHead * 0.45 + sigGlow * 0.38) * openEndFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  }
`;

/**
 * Chamber 06 — Connection: 3D Problem-Sharing Roadmap
 * One continuous organic 3D beam-of-light spline matching the background JARVIS core,
 * with 4 sequential problem-sharing nodes and an open-ended trajectory.
 */
export function buildConnectionGateway(
  scene: THREE.Scene,
  _bordeauxMat: THREE.Material,
  _pewterMat: THREE.Material
) {
  const group = new THREE.Group();
  group.position.set(0, 0.25, -96);
  scene.add(group);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T) => {
    disposables.push(o);
    return o;
  };

  // Centered 3D zig-zag trajectory occupying most of the page, continuing openly at the far end
  const zigZagPoints = [
    new THREE.Vector3(-3.5, -1.25, 0.55),
    new THREE.Vector3(-1.95, 1.35, -0.15), // Node 01
    new THREE.Vector3(-0.35, -1.15, 0.25), // Node 02
    new THREE.Vector3(1.25, 1.4, -0.25),   // Node 03
    new THREE.Vector3(2.75, -1.05, 0.15),  // Node 04
    new THREE.Vector3(3.95, 1.55, -1.2),   // ongoing open-ended trajectory
  ];
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < zigZagPoints.length - 1; i++) {
    curve.add(new THREE.LineCurve3(zigZagPoints[i], zigZagPoints[i + 1]));
  }
  const segLengths = curve.getCurveLengths();
  const totalLen = segLengths[segLengths.length - 1] || 1;
  PROBLEM_ROADMAP_STEPS.forEach((step, idx) => {
    step.t = segLengths[idx] / totalLen;
  });

  const makeBeamMat = (isOuter: number) =>
    track(
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uProgress: { value: 0 },
          uActiveT: { value: 0.16 },
          uHasActive: { value: 0 },
          uTime: { value: 0 },
          uIsOuter: { value: isOuter },
        },
      })
    );

  // Dual-layer volumetric beam of light (bright core + soft outer halo)
  const innerGeo = track(new THREE.TubeGeometry(curve, 160, 0.013, 10, false));
  const innerMat = makeBeamMat(0);
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  group.add(innerMesh);

  const outerGeo = track(new THREE.TubeGeometry(curve, 160, 0.042, 10, false));
  const outerMat = makeBeamMat(1);
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  group.add(outerMesh);

  // Luminous Signal Sphere riding the construction head
  const signalHead = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.06, 16, 16)),
    track(
      new THREE.MeshBasicMaterial({
        color: '#D8ECFF',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      })
    )
  );
  group.add(signalHead);

  // 4 Reusable Roadmap Nodes positioned along the 3D beam
  const nodeGeo = track(new THREE.SphereGeometry(0.11, 24, 24));
  const ringGeo = track(new THREE.TorusGeometry(0.18, 0.008, 8, 36));
  const hitGeo = track(new THREE.SphereGeometry(0.26, 10, 8));
  const nodePositions = PROBLEM_ROADMAP_STEPS.map((m) => curve.getPointAt(m.t));
  const nodeMats: THREE.MeshPhysicalMaterial[] = [];
  const ringMats: THREE.MeshBasicMaterial[] = [];
  const nodeGroups: THREE.Group[] = [];
  const hitMeshes: THREE.Mesh[] = [];

  PROBLEM_ROADMAP_STEPS.forEach((m, idx) => {
    const nodeGroup = new THREE.Group();
    nodeGroup.position.copy(nodePositions[idx]);
    nodeGroup.scale.setScalar(0.001);
    group.add(nodeGroup);

    const mat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#142238',
        emissive: '#73BDFF',
        emissiveIntensity: 0.65,
        metalness: 0.65,
        roughness: 0.22,
        clearcoat: 0.7,
      })
    );
    const mesh = new THREE.Mesh(nodeGeo, mat);
    nodeGroup.add(mesh);

    const rMat = track(
      new THREE.MeshBasicMaterial({
        color: '#9ED2FF',
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      })
    );
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.rotation.x = Math.PI * 0.38;
    ring.rotation.y = idx * 0.5;
    nodeGroup.add(ring);

    nodeMats.push(mat);
    ringMats.push(rMat);
    nodeGroups.push(nodeGroup);

    const hit = new THREE.Mesh(hitGeo, track(new THREE.MeshBasicMaterial({ visible: false })));
    hit.position.copy(nodePositions[idx]);
    hit.userData = { type: 'roadmapStep', index: idx, id: m.id };
    group.add(hit);
    hitMeshes.push(hit);
  });

  const mapLight = new THREE.PointLight('#73BDFF', 5.5, 14, 1.5);
  mapLight.position.set(0.5, 0.8, 1.5);
  group.add(mapLight);

  let progress = 0;
  let playing = false;
  let hovered = -1;
  let selected = -1;
  let revealedCount = 0;
  let onRevealCallback: ((revealed: number) => void) | null = null;

  return {
    group,
    hitMeshes,
    setLayout(aspect: number) {
      if (aspect < 0.85) {
        group.position.set(0, 1.38, -96);
        group.scale.setScalar(0.38);
      } else {
        group.position.set(0, 0.25, -96);
        group.scale.setScalar(1);
      }
    },
    startReveal(reducedMotion: boolean, onReveal?: (revealed: number) => void) {
      onRevealCallback = onReveal ?? null;
      if (reducedMotion) {
        progress = 1;
        playing = false;
        revealedCount = PROBLEM_ROADMAP_STEPS.length;
        if (onRevealCallback) onRevealCallback(revealedCount);
        return;
      }
      progress = 0.02;
      revealedCount = 0;
      playing = true;
      if (onRevealCallback) onRevealCallback(0);
    },
    setHovered(idx: number) {
      hovered = idx;
    },
    setSelected(idx: number) {
      selected = idx;
    },
    hitTest(raycaster: THREE.Raycaster) {
      if (!group.visible) return -1;
      const res = raycaster.intersectObjects(hitMeshes, false);
      return res.length ? (res[0].object.userData.index as number) : -1;
    },
    update(elapsed: number, dt: number, _activeChannelIdx: number, reducedMotion: boolean) {
      if (!group.visible) return;

      if (playing && !reducedMotion) {
        progress = Math.min(1, progress + dt * 0.34); // ~2.9s organic draw
        if (progress >= 1) playing = false;
      } else if (reducedMotion) {
        progress = 1;
      }

      innerMat.uniforms.uProgress.value = progress;
      innerMat.uniforms.uTime.value = elapsed;
      outerMat.uniforms.uProgress.value = progress;
      outerMat.uniforms.uTime.value = elapsed;

      const focusIdx = hovered >= 0 ? hovered : selected;
      const hasAct = focusIdx >= 0 ? 1 : 0;
      innerMat.uniforms.uHasActive.value = hasAct;
      outerMat.uniforms.uHasActive.value = hasAct;
      if (focusIdx >= 0) {
        const tVal = PROBLEM_ROADMAP_STEPS[focusIdx].t;
        innerMat.uniforms.uActiveT.value = tVal;
        outerMat.uniforms.uActiveT.value = tVal;
      }

      // Position traveling signal head while constructing
      if (progress < 0.995 && !reducedMotion) {
        signalHead.visible = true;
        curve.getPointAt(progress, signalHead.position);
      } else {
        signalHead.visible = false;
      }

      // Sequentially reveal roadmap nodes as the beam of light reaches them
      let newRevealed = 0;
      PROBLEM_ROADMAP_STEPS.forEach((m, idx) => {
        const isReached = progress >= m.t;
        if (isReached) newRevealed = idx + 1;

        const isFocus = idx === hovered || idx === selected;
        const targetScale = isReached ? (isFocus ? 1.42 : 1.0) : 0.001;
        const ng = nodeGroups[idx];
        ng.scale.setScalar(THREE.MathUtils.lerp(ng.scale.x, targetScale, reducedMotion ? 1 : 0.16));
        if (!reducedMotion && isReached) {
          ng.children[1].rotation.z = elapsed * 0.45 + idx;
        }

        const mat = nodeMats[idx];
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          isFocus ? 2.1 : isReached ? 0.75 : 0.1,
          0.14
        );
        mat.emissive.lerp(new THREE.Color(isFocus ? '#E11D48' : '#73BDFF'), 0.14);
        ringMats[idx].opacity = THREE.MathUtils.lerp(
          ringMats[idx].opacity,
          isFocus ? 0.92 : isReached ? 0.48 : 0.0,
          0.14
        );
      });

      if (newRevealed !== revealedCount) {
        revealedCount = newRevealed;
        if (onRevealCallback) onRevealCallback(revealedCount);
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
      scene.remove(group);
    },
  };
}
