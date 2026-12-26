import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { projects } from '../data/projects';

export type ChamberId =
  | 'arrival'
  | 'identity'
  | 'laboratory'
  | 'experiments'
  | 'journey'
  | 'connection';

export const CHAMBERS: { id: ChamberId; index: string; label: string; z: number }[] = [
  { id: 'arrival', index: '01', label: 'ARRIVAL', z: 0 },
  { id: 'identity', index: '02', label: 'IDENTITY', z: -18 },
  { id: 'laboratory', index: '03', label: 'LABORATORY', z: -36 },
  { id: 'experiments', index: '04', label: 'EXPERIMENTS', z: -56 },
  { id: 'journey', index: '05', label: 'JOURNEY', z: -76 },
  { id: 'connection', index: '06', label: 'CONNECTION', z: -96 },
];

const MATERIAL_BASE = '/assets/materials/bordeaux/metal-058-a/';

// Custom GLSL Shader: Architectural Horizon Floor with Obsidian/Navy/Bordeaux Pulse
const FLOOR_VERTEX = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOR_FRAGMENT = `
  uniform float uTime;
  uniform float uCameraZ;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 grid = abs(fract(vWorldPos.xz * 0.35 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.35);
    float line = min(grid.x, grid.y);
    float gridAlpha = 1.0 - min(line, 1.0);

    float distToCam = length(vWorldPos.xz - vec2(0.0, uCameraZ - 4.0));
    float fade = exp(-distToCam * 0.055);

    float pulse = 0.5 + 0.5 * sin(vWorldPos.z * 0.18 - uTime * 0.8);
    vec3 baseCol = vec3(0.035, 0.039, 0.055); // Obsidian #090A0E
    vec3 lineCol = mix(vec3(0.078, 0.133, 0.22), vec3(0.32, 0.082, 0.133), pulse * 0.65);

    vec3 finalCol = mix(baseCol, lineCol, gridAlpha * 0.42 * fade);
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// Custom GLSL Shader: Bordeaux Energy Portal / Distortion Halo
const PORTAL_VERTEX = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(uv.x * 8.0 + uTime * 1.4) * 0.04 + cos(uv.y * 8.0 - uTime * 1.1) * 0.04;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PORTAL_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec2 c = vUv - 0.5;
    float r = length(c);
    float angle = atan(c.y, c.x);

    float ring = smoothstep(0.48, 0.45, r) * smoothstep(0.22, 0.34, r);
    float wave = 0.5 + 0.5 * sin(angle * 4.0 + uTime * 1.2 - r * 12.0);
    float glow = exp(-r * 4.2) * 0.55;

    vec3 col = mix(vec3(0.078, 0.133, 0.22), uAccent, wave * 0.85 + 0.15);
    float alpha = (ring * (0.35 + 0.45 * wave) + glow) * smoothstep(0.5, 0.36, r);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface WorldCanvasProps {
  activeChamber: ChamberId;
  activeProjectIndex: number;
  activeTechIndex: number;
  materialRevealed: boolean;
  reducedMotion: boolean;
  onSelectProject: (index: number) => void;
  onSelectTech: (index: number) => void;
  onRevealMaterial: () => void;
}

export function WorldCanvas({
  activeChamber,
  activeProjectIndex,
  activeTechIndex,
  materialRevealed,
  reducedMotion,
  onSelectProject,
  onSelectTech,
  onRevealMaterial,
}: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.4, -4));
  const arrivalWireRef = useRef<THREE.Mesh | null>(null);
  const arrivalSolidRef = useRef<THREE.Mesh | null>(null);
  const projectMeshesRef = useRef<THREE.Mesh[]>([]);
  const techNodesRef = useRef<THREE.Mesh[]>([]);
  const portalMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const callbacksRef = useRef({ onSelectProject, onSelectTech, onRevealMaterial });
  callbacksRef.current = { onSelectProject, onSelectTech, onRevealMaterial };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090A0E');
    scene.fog = new THREE.FogExp2('#090A0E', 0.032);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 140);
    camera.position.set(0, 1.35, 6.2);
    cameraRef.current = camera;

    // Self-contained environment reflection (tuned so Bordeaux remains deep & metallic)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.3;

    // Global & Chamber Lighting
    scene.add(new THREE.AmbientLight('#142238', 0.55));
    const keyLight = new THREE.DirectionalLight('#E5E0DC', 2.4);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const bordeauxLight = new THREE.PointLight('#85283B', 16, 22, 1.4);
    bordeauxLight.position.set(2.5, 2.2, 1.5);
    scene.add(bordeauxLight);

    const navyLight = new THREE.PointLight('#2B4870', 12, 24, 1.4);
    navyLight.position.set(-4, 3, -4);
    scene.add(navyLight);

    // Load Bordeaux Metal 058 A PBR Maps
    const loader = new THREE.TextureLoader();
    const prepTex = (tex: THREE.Texture, srgb = false) => {
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 1.5);
      return tex;
    };

    const bordeauxColor = prepTex(loader.load(`${MATERIAL_BASE}bordeaux-color-2k.jpg`), true);
    const bordeauxNormal = prepTex(loader.load(`${MATERIAL_BASE}metal-058-normal-gl-2k.jpg`));
    const bordeauxRough = prepTex(loader.load(`${MATERIAL_BASE}metal-058-roughness-2k.jpg`));
    const bordeauxMetal = prepTex(loader.load(`${MATERIAL_BASE}metal-058-metalness-2k.jpg`));

    const bordeauxPBR = new THREE.MeshPhysicalMaterial({
      map: bordeauxColor,
      normalMap: bordeauxNormal,
      normalMapType: THREE.TangentSpaceNormalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: bordeauxRough,
      metalnessMap: bordeauxMetal,
      roughness: 1.0,
      metalness: 1.0,
      emissive: '#1D050A',
      emissiveIntensity: 0.3,
      clearcoat: 0.18,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.45,
      transparent: true,
      opacity: materialRevealed ? 1 : 0.15,
    });

    const pewterMat = new THREE.MeshStandardMaterial({
      color: '#92949B',
      metalness: 0.9,
      roughness: 0.24,
    });

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: '#0D0E14',
      metalness: 0.45,
      roughness: 0.5,
    });

    // Architectural Shader Floor
    const floorMat = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX,
      fragmentShader: FLOOR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uCameraZ: { value: 6.2 },
      },
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 160), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.6, -48);
    scene.add(floor);

    // =========================================================================
    // CHAMBER 01: ARRIVAL (z = 0) — Sketch-to-Material Bordeaux Monolith
    // =========================================================================
    const arrivalGroup = new THREE.Group();
    arrivalGroup.position.set(1.35, 0.55, -0.5);
    scene.add(arrivalGroup);

    const arrivalGeo = new THREE.TorusKnotGeometry(1.05, 0.33, 200, 44, 2, 3);
    const arrivalSolid = new THREE.Mesh(arrivalGeo, bordeauxPBR);
    arrivalSolid.userData = { type: 'arrival' };
    arrivalGroup.add(arrivalSolid);
    arrivalSolidRef.current = arrivalSolid;

    const arrivalWireMat = new THREE.MeshBasicMaterial({
      color: '#92949B',
      wireframe: true,
      transparent: true,
      opacity: materialRevealed ? 0.08 : 0.48,
    });
    const arrivalWire = new THREE.Mesh(arrivalGeo, arrivalWireMat);
    arrivalWire.scale.setScalar(1.015);
    arrivalGroup.add(arrivalWire);
    arrivalWireRef.current = arrivalWire;

    const gimbalOuter = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.02, 20, 128), pewterMat);
    const gimbalInner = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.014, 16, 110),
      new THREE.MeshStandardMaterial({ color: '#85283B', metalness: 0.85, roughness: 0.25 })
    );
    arrivalGroup.add(gimbalOuter, gimbalInner);

    // =========================================================================
    // CHAMBER 02: IDENTITY (z = -18) — Three Architectural Glass & Metal Pillars
    // =========================================================================
    const identityGroup = new THREE.Group();
    identityGroup.position.set(0, 0.3, -18);
    scene.add(identityGroup);

    [-2.4, 0, 2.4].forEach((x, idx) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 2.8 + (idx === 1 ? 0.5 : 0), 0.35),
        idx === 1 ? bordeauxPBR : obsidianMat
      );
      pillar.position.set(x, 0, idx === 1 ? -0.6 : 0.2);
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 2.86 + (idx === 1 ? 0.5 : 0), 0.3),
        new THREE.MeshBasicMaterial({ color: '#521522', wireframe: true, transparent: true, opacity: 0.35 })
      );
      frame.position.copy(pillar.position);
      identityGroup.add(pillar, frame);
    });

    // =========================================================================
    // CHAMBER 03: LABORATORY (z = -36) — 5 Interactive Tech Discipline Nodes
    // =========================================================================
    const labGroup = new THREE.Group();
    labGroup.position.set(0, 0.5, -36);
    scene.add(labGroup);

    const labCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 1), bordeauxPBR);
    labGroup.add(labCore);

    const techMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const node = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.42, 0),
        i === activeTechIndex ? bordeauxPBR : pewterMat.clone()
      );
      node.position.set(Math.cos(angle) * 2.75, Math.sin(angle) * 0.9, Math.sin(angle) * 1.4);
      node.userData = { type: 'tech', index: i };
      labGroup.add(node);
      techMeshes.push(node);
    }
    techNodesRef.current = techMeshes;

    // =========================================================================
    // CHAMBER 04: EXPERIMENTS (z = -56) — 8 Interactive Project Artifacts + Shader Portal
    // =========================================================================
    const expGroup = new THREE.Group();
    expGroup.position.set(0, 0.5, -56);
    scene.add(expGroup);

    const portalMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_VERTEX,
      fragmentShader: PORTAL_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: new THREE.Color('#85283B') },
      },
    });
    portalMatRef.current = portalMat;
    const portalDisc = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6, 32, 32), portalMat);
    portalDisc.position.set(1.4, 0.1, -2.5);
    expGroup.add(portalDisc);

    const projMeshes: THREE.Mesh[] = [];
    const projGeos = [
      new THREE.TorusKnotGeometry(0.68, 0.22, 120, 32),
      new THREE.OctahedronGeometry(0.8, 0),
      new THREE.DodecahedronGeometry(0.75, 0),
      new THREE.BoxGeometry(1.1, 1.1, 1.1),
      new THREE.TorusGeometry(0.7, 0.22, 24, 64),
      new THREE.IcosahedronGeometry(0.78, 1),
      new THREE.CylinderGeometry(0.55, 0.75, 1.25, 6),
      new THREE.ConeGeometry(0.75, 1.35, 32),
    ];

    projects.forEach((_, idx) => {
      const mesh = new THREE.Mesh(projGeos[idx % projGeos.length], bordeauxPBR);
      const offset = idx - activeProjectIndex;
      mesh.position.set(1.4 + offset * 3.4, 0.1, -Math.abs(offset) * 1.4);
      mesh.scale.setScalar(idx === activeProjectIndex ? 1.15 : 0.65);
      mesh.userData = { type: 'project', index: idx };
      expGroup.add(mesh);
      projMeshes.push(mesh);
    });
    projectMeshesRef.current = projMeshes;

    // =========================================================================
    // CHAMBER 05: JOURNEY (z = -76) — Architectural Milestone Beacons
    // =========================================================================
    const journeyGroup = new THREE.Group();
    journeyGroup.position.set(0, 0, -76);
    scene.add(journeyGroup);

    [-2.5, 0, 2.5].forEach((x, idx) => {
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.24, 3.2 - idx * 0.4, 24),
        idx === 0 ? bordeauxPBR : pewterMat
      );
      beacon.position.set(x, 0, -idx * 1.4);
      journeyGroup.add(beacon);
    });

    // =========================================================================
    // CHAMBER 06: CONNECTION (z = -96) — Bordeaux Metal Portal Ring
    // =========================================================================
    const connGroup = new THREE.Group();
    connGroup.position.set(0, 0.5, -96);
    scene.add(connGroup);

    const connRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.22, 32, 120), bordeauxPBR);
    const connInner = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.02, 16, 100), pewterMat);
    connGroup.add(connRing, connInner);

    // Subtle Atmospheric Particles
    const starCount = 360;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 24;
      starPos[i * 3 + 1] = Math.random() * 8 - 1;
      starPos[i * 3 + 2] = -Math.random() * 110 + 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: '#92949B', size: 0.045, transparent: true, opacity: 0.55 })
    );
    scene.add(stars);

    // Pointer Parallax, Drag-to-Rotate & Raycasting
    const pointer = { x: 0, y: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0, moved: false };
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      drag.active = true;
      drag.moved = false;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (drag.active) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        drag.rotY += dx * 0.008;
        drag.rotX += dy * 0.006;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = drag.active && !drag.moved;
      drag.active = false;
      if (!wasClick) return;

      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const targets = [arrivalSolid, ...techMeshes, ...projMeshes];
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.type === 'arrival') callbacksRef.current.onRevealMaterial();
        if (data.type === 'tech') callbacksRef.current.onSelectTech(data.index);
        if (data.type === 'project') callbacksRef.current.onSelectProject(data.index);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Render Loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      floorMat.uniforms.uTime.value = elapsed;
      floorMat.uniforms.uCameraZ.value = camera.position.z;
      portalMat.uniforms.uTime.value = elapsed;

      if (!reducedMotion) {
        arrivalSolid.rotation.y += dt * 0.22;
        arrivalWire.rotation.copy(arrivalSolid.rotation);
        gimbalOuter.rotation.z -= dt * 0.14;
        gimbalOuter.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.25) * 0.08;
        gimbalInner.rotation.y += dt * 0.2;
        gimbalInner.rotation.z = -Math.PI / 4;

        labCore.rotation.y += dt * 0.3;
        connRing.rotation.y = Math.sin(elapsed * 0.3) * 0.25;
        connInner.rotation.x = Math.cos(elapsed * 0.4) * 0.3;

        projMeshes.forEach((m, i) => {
          m.rotation.y += dt * (i === activeProjectIndex ? 0.45 : 0.18);
        });
      }

      // Apply drag rotation to arrival & active project
      arrivalGroup.rotation.y = THREE.MathUtils.lerp(arrivalGroup.rotation.y, drag.rotY + pointer.x * 0.22, 0.07);
      arrivalGroup.rotation.x = THREE.MathUtils.lerp(arrivalGroup.rotation.x, drag.rotX - pointer.y * 0.14, 0.07);

      // Subtle camera parallax
      const targetCamX = pointer.x * (reducedMotion ? 0 : 0.45);
      const targetCamY = 1.35 - pointer.y * (reducedMotion ? 0 : 0.22);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.05);
      camera.lookAt(lookTargetRef.current);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) container.removeChild(domEl);
    };
  }, [reducedMotion]);

  // GSAP Camera Choreography on Chamber Change
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const chamber = CHAMBERS.find((c) => c.id === activeChamber) || CHAMBERS[0];
    const targetZ = chamber.z + 6.2;
    const lookZ = chamber.z - 4.0;

    if (reducedMotion) {
      camera.position.z = targetZ;
      lookTargetRef.current.set(0, 0.45, lookZ);
      return;
    }

    gsap.to(camera.position, {
      z: targetZ,
      duration: 1.25,
      ease: 'power3.inOut',
    });
    gsap.to(lookTargetRef.current, {
      z: lookZ,
      duration: 1.25,
      ease: 'power3.inOut',
    });
  }, [activeChamber, reducedMotion]);

  // Sketch-to-Material Shader/Opacity Transition on Arrival Monolith
  useEffect(() => {
    if (!arrivalSolidRef.current || !arrivalWireRef.current) return;
    const solidMat = arrivalSolidRef.current.material as THREE.MeshPhysicalMaterial;
    const wireMat = arrivalWireRef.current.material as THREE.MeshBasicMaterial;
    gsap.to(solidMat, { opacity: materialRevealed ? 1 : 0.16, duration: 0.9, ease: 'power2.out' });
    gsap.to(wireMat, { opacity: materialRevealed ? 0.08 : 0.52, duration: 0.9, ease: 'power2.out' });
  }, [materialRevealed]);

  // Reposition Project Artifacts Smoothly when Active Project Changes
  useEffect(() => {
    projectMeshesRef.current.forEach((mesh, idx) => {
      const offset = idx - activeProjectIndex;
      gsap.to(mesh.position, {
        x: 1.4 + offset * 3.4,
        z: -Math.abs(offset) * 1.4,
        duration: 0.75,
        ease: 'power3.out',
      });
      gsap.to(mesh.scale, {
        x: idx === activeProjectIndex ? 1.15 : 0.65,
        y: idx === activeProjectIndex ? 1.15 : 0.65,
        z: idx === activeProjectIndex ? 1.15 : 0.65,
        duration: 0.6,
        ease: 'power2.out',
      });
    });

    if (portalMatRef.current) {
      const proj = projects[activeProjectIndex];
      const accentHex =
        proj?.category === 'AI systems'
          ? '#85283B'
          : proj?.category === 'Applications'
            ? '#2B4870'
            : '#92949B';
      portalMatRef.current.uniforms.uAccent.value.set(accentHex);
    }
  }, [activeProjectIndex]);

  // Highlight Active Tech Node
  useEffect(() => {
    techNodesRef.current.forEach((node, idx) => {
      const isSelected = idx === activeTechIndex;
      gsap.to(node.scale, {
        x: isSelected ? 1.45 : 0.9,
        y: isSelected ? 1.45 : 0.9,
        z: isSelected ? 1.45 : 0.9,
        duration: 0.45,
        ease: 'power2.out',
      });
    });
  }, [activeTechIndex]);

  return <div ref={containerRef} className="world-canvas" />;
}
