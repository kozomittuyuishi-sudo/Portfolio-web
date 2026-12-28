import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildGalleryEnvironment } from './ChamberEnvironments';
import { buildIdentityCore } from './chambers/IdentityCore';
import { buildLaboratoryNetwork, projectsUsing, VERIFIED_TECH_NODES } from './chambers/LaboratoryNetwork';
import {
  buildExperimentsConstellation,
  type ExperimentMode,
} from './chambers/ExperimentsConstellation';
import { buildJourneyTimeline } from './chambers/JourneyTimeline';
import { buildConnectionGateway } from './chambers/ConnectionGateway';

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

/**
 * Shared holographic intelligence staging.
 * One Identity Core instance travels with the camera; each chamber defines where it
 * sits (relative to the chamber origin), how large it is and how present it feels.
 */
type HoloStage = { x: number; y: number; dz: number; scale: number; opacity: number; glow: number };
const CENTERED_BIG_HOLO: HoloStage = { x: 0, y: 0.45, dz: -4.0, scale: 2.35, opacity: 0.36, glow: 0.26 };

const HOLO_STAGES: Record<ChamberId, HoloStage> = {
  // Primary exhibit: IdentityCore 3D hologram, large, right of the editorial intro
  arrival: { x: 1.95, y: 0.6, dz: -0.8, scale: 1.6, opacity: 1, glow: 1 },
  // Common centered, big JARVIS hologram across all other chambers
  identity: CENTERED_BIG_HOLO,
  laboratory: CENTERED_BIG_HOLO,
  experiments: CENTERED_BIG_HOLO,
  journey: CENTERED_BIG_HOLO,
  connection: CENTERED_BIG_HOLO,
};

function resolveHoloStage(id: ChamberId, aspect: number) {
  const chamber = CHAMBERS.find((c) => c.id === id) || CHAMBERS[0];
  const s = HOLO_STAGES[id];
  const stage = { x: s.x, y: s.y, z: chamber.z + s.dz, scale: s.scale, opacity: s.opacity, glow: s.glow };
  if (aspect < 0.85) {
    // Portrait / mobile: centre it high in the frame, smaller, and quieter behind panels
    const primary = id === 'arrival' || id === 'identity';
    stage.x = id === 'identity' ? 0 : s.x * 0.15;
    stage.y = s.y + (primary ? 1.15 : 0.9);
    stage.scale = s.scale * (primary ? 0.62 : 0.8);
    stage.opacity = s.opacity * (primary ? 0.8 : 0.75);
    stage.glow = s.glow * 0.75;
  }
  return stage;
}

const FLOOR_VERTEX = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOR_FRAGMENT = `
  uniform float uTime;
  uniform float uCameraZ;
  varying vec3 vWorldPos;

  void main() {
    vec2 grid = abs(fract(vWorldPos.xz * 0.35 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.35);
    float line = min(grid.x, grid.y);
    float gridAlpha = 1.0 - min(line, 1.0);

    float distToCam = length(vWorldPos.xz - vec2(0.0, uCameraZ - 4.0));
    float fade = exp(-distToCam * 0.055);

    float pulse = 0.5 + 0.5 * sin(vWorldPos.z * 0.18 - uTime * 0.8);
    vec3 baseCol = vec3(0.035, 0.039, 0.055);
    vec3 lineCol = mix(vec3(0.078, 0.133, 0.22), vec3(0.32, 0.082, 0.133), pulse * 0.65);

    vec3 finalCol = mix(baseCol, lineCol, gridAlpha * 0.42 * fade);
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

interface WorldCanvasProps {
  activeChamber: ChamberId;
  activeProjectIndex: number;
  experimentMode: ExperimentMode;
  experimentExploded: boolean;
  activeTechIndex: number;
  activeJourneyIndex: number;
  activeChannelIndex: number;
  activeConnMilestone: number;
  reducedMotion: boolean;
  onSelectProject: (index: number) => void;
  onSelectTech: (index: number) => void;
  onSelectJourney: (index: number) => void;
  onSelectConnMilestone?: (index: number) => void;
  onConnMilestoneRevealed?: (count: number) => void;
  onProjectAssembled?: () => void;
}

export function WorldCanvas({
  activeChamber,
  activeProjectIndex,
  experimentMode,
  experimentExploded,
  activeTechIndex,
  activeJourneyIndex,
  activeChannelIndex,
  activeConnMilestone,
  reducedMotion,
  onSelectProject,
  onSelectTech,
  onSelectJourney,
  onSelectConnMilestone,
  onConnMilestoneRevealed,
  onProjectAssembled,
}: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.45, -4));
  const holoStateRef = useRef(
    resolveHoloStage(activeChamber, typeof window !== 'undefined' ? window.innerWidth / window.innerHeight : 1.6)
  );
  const activeChamberRef = useRef(activeChamber);
  activeChamberRef.current = activeChamber;
  const prevChamberRef = useRef<ChamberId>(activeChamber);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const holoSpinBoostRef = useRef(0);

  const stateRef = useRef({
    activeTechIndex,
    activeJourneyIndex,
    activeChannelIndex,
    activeConnMilestone,
  });
  stateRef.current = { activeTechIndex, activeJourneyIndex, activeChannelIndex, activeConnMilestone };

  const triggerAssemblyRef = useRef<((idx: number, rm: boolean, cb?: () => void) => void) | null>(null);
  const setExpModeRef = useRef<((mode: ExperimentMode, rm: boolean) => void) | null>(null);
  const setExpExplodedRef = useRef<((exploded: boolean) => void) | null>(null);
  const setLabSelectedRef = useRef<((idx: number) => void) | null>(null);
  const startConnRevealRef = useRef<((rm: boolean, cb?: (c: number) => void) => void) | null>(null);
  const setConnSelectedRef = useRef<((idx: number) => void) | null>(null);
  const callbacksRef = useRef({
    onSelectProject,
    onSelectTech,
    onSelectJourney,
    onSelectConnMilestone,
    onConnMilestoneRevealed,
    onProjectAssembled,
  });
  callbacksRef.current = {
    onSelectProject,
    onSelectTech,
    onSelectJourney,
    onSelectConnMilestone,
    onConnMilestoneRevealed,
    onProjectAssembled,
  };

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

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.28;

    scene.add(new THREE.AmbientLight('#142238', 0.6));
    const dirLight = new THREE.DirectionalLight('#E5E0DC', 2.2);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);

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
      emissiveIntensity: 0.28,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.45,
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

    // Build Shared Architectural Gallery Framing
    const galleryEnv = buildGalleryEnvironment(scene, pewterMat, obsidianMat);

    // Shared holographic intelligence (single instance, staged per chamber)
    const hologram = buildIdentityCore(scene, {
      quality: window.innerWidth < 760 ? 0.6 : 1,
    });
    hologram.setViewport(height * renderer.getPixelRatio(), camera.fov);
    const holoState = holoStateRef.current;
    const applyHolo = () => {
      hologram.group.position.set(holoState.x, holoState.y, holoState.z);
      hologram.group.scale.setScalar(holoState.scale);
      hologram.setPresence(holoState.opacity, holoState.glow);
    };
    applyHolo();

    // Build Remaining Chambers
    const laboratory = buildLaboratoryNetwork(scene, { quality: window.innerWidth < 760 ? 0.6 : 1 });
    laboratory.setViewport(height * renderer.getPixelRatio(), camera.fov);
    laboratory.setLayout(width / height);
    setLabSelectedRef.current = (idx: number) => laboratory.setSelected(idx);

    // Holographic tooltip for technology nodes (updated imperatively each frame)
    const tip = document.createElement('div');
    tip.className = 'lab-tooltip';
    tip.setAttribute('role', 'status');
    tip.setAttribute('aria-live', 'polite');
    container.appendChild(tip);
    let tipIndex = -2;
    const renderTip = (i: number) => {
      if (i === tipIndex) return;
      tipIndex = i;
      if (i < 0) {
        tip.classList.remove('is-visible');
        return;
      }
      const t = VERIFIED_TECH_NODES[i];
      const used = projectsUsing(t);
      tip.innerHTML = '';
      const eyebrow = document.createElement('span');
      eyebrow.className = 'lab-tooltip-eyebrow';
      eyebrow.textContent = t.group;
      const name = document.createElement('strong');
      name.textContent = t.name;
      const role = document.createElement('p');
      role.textContent = t.role;
      tip.append(eyebrow, name, role);
      if (used.length) {
        const u = document.createElement('small');
        u.textContent = `Used in: ${used.join(', ')}`;
        tip.append(u);
      }
      tip.classList.add('is-visible');
    };
    let hoverNdc: { x: number; y: number } | null = null;
    const experiments = buildExperimentsConstellation(scene, bordeauxPBR, pewterMat);
    experiments.setLayout(width / height);
    const journey = buildJourneyTimeline(scene, bordeauxPBR);
    const connection = buildConnectionGateway(scene, bordeauxPBR, pewterMat);
    connection.setLayout(width / height);
    startConnRevealRef.current = connection.startReveal;
    setConnSelectedRef.current = connection.setSelected;
    if (activeChamberRef.current === 'connection') {
      connection.startReveal(reducedMotion, callbacksRef.current.onConnMilestoneRevealed);
    }

    triggerAssemblyRef.current = experiments.triggerAssembly;
    setExpModeRef.current = experiments.setMode;
    setExpExplodedRef.current = experiments.setExploded;
    experiments.setMode(experimentMode, true);
    experiments.triggerAssembly(activeProjectIndex, reducedMotion);

    // Imperative 60fps overlay for Experiments 3D annotations, dimensions & constellation connector
    const expOverlay = document.createElement('div');
    expOverlay.className = 'exp-canvas-overlay';
    expOverlay.setAttribute('aria-hidden', 'true');
    const expSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expSvg.setAttribute('class', 'exp-constellation-beam-svg');
    const expBeamPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    expBeamPath.setAttribute('class', 'exp-constellation-beam-path');
    const expBeamDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    expBeamDot.setAttribute('r', '4');
    expBeamDot.setAttribute('class', 'exp-constellation-beam-dot');
    expSvg.append(expBeamPath, expBeamDot);
    const expTagsLayer = document.createElement('div');
    expTagsLayer.className = 'exp-tags-layer';
    expOverlay.append(expSvg, expTagsLayer);
    container.appendChild(expOverlay);
    let lastTagSignature = '';

    // Subtle Atmospheric Particles
    const starCount = 320;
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
      new THREE.PointsMaterial({ color: '#92949B', size: 0.045, transparent: true, opacity: 0.5 })
    );
    scene.add(stars);

    // Pointer Parallax, Drag-to-Rotate & Raycasting
    const pointer = { x: 0, y: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0, moved: false, lab: false, exp: false };
    const inLab = () => activeChamberRef.current === 'laboratory';
    const inExp = () => activeChamberRef.current === 'experiments';
    const inConn = () => activeChamberRef.current === 'connection';
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      drag.active = true;
      drag.moved = false;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.lab = inLab();
      drag.exp = inExp();
      if (drag.lab) {
        laboratory.beginDrag();
        domEl.setPointerCapture?.(e.pointerId);
      } else if (drag.exp) {
        experiments.beginDrag();
        domEl.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (drag.active) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        if (drag.lab) laboratory.dragBy(dx, dy);
        else if (drag.exp) experiments.dragBy(dx, dy);
        else {
          drag.rotY += dx * 0.008;
          drag.rotX = THREE.MathUtils.clamp(drag.rotX + dy * 0.006, -0.65, 0.65);
        }
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      }
      if ((inLab() || inConn()) && e.target === domEl) hoverNdc = { x: e.clientX, y: e.clientY };
      else if (inLab() || inConn()) hoverNdc = null;
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = drag.active && !drag.moved;
      const wasLab = drag.lab;
      const wasExp = drag.exp;
      drag.active = false;
      drag.lab = false;
      drag.exp = false;
      if (wasLab) laboratory.endDrag();
      if (wasExp) experiments.endDrag();
      if (!wasClick) return;

      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (wasLab) {
        const idx = laboratory.hitTest(raycaster);
        // click a node to select (again to clear); click empty space to clear
        const next = idx >= 0 && idx !== laboratory.selected ? idx : -1;
        laboratory.setSelected(next);
        if (next >= 0) callbacksRef.current.onSelectTech(next);
        return;
      }
      if (inConn() && connection.group.visible) {
        const idx = connection.hitTest(raycaster);
        const next = idx >= 0 && idx !== stateRef.current.activeConnMilestone ? idx : -1;
        connection.setSelected(next);
        callbacksRef.current.onSelectConnMilestone?.(next);
        return;
      }
      const targets = [
        ...experiments.pieceMeshes,
        ...journey.milestoneCores,
      ];
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.type === 'techNode') callbacksRef.current.onSelectTech(data.index);
        if (data.type === 'projectPiece') callbacksRef.current.onSelectProject(data.index);
        if (data.type === 'milestone') callbacksRef.current.onSelectJourney(data.index);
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
      hologram.setViewport(h * renderer.getPixelRatio(), camera.fov);
      laboratory.setViewport(h * renderer.getPixelRatio(), camera.fov);
      laboratory.setLayout(w / h);
      experiments.setLayout(w / h);
      connection.setLayout(w / h);
      gsap.killTweensOf(holoState);
      Object.assign(holoState, resolveHoloStage(activeChamberRef.current, w / h));
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      floorMat.uniforms.uTime.value = elapsed;
      floorMat.uniforms.uCameraZ.value = camera.position.z;

      applyHolo();
      // Gentle pointer parallax everywhere; drag-to-orbit is strongest on Arrival
      const dragInfluence = activeChamberRef.current === 'arrival' ? 1 : 0.25;
      const motionScale = reducedMotion ? 0 : 1;
      hologram.group.rotation.y = THREE.MathUtils.lerp(
        hologram.group.rotation.y,
        (drag.rotY * dragInfluence + pointer.x * 0.28) * motionScale,
        0.05
      );
      hologram.group.rotation.x = THREE.MathUtils.lerp(hologram.group.rotation.x, -pointer.y * 0.14 * motionScale, 0.05);
      hologram.update(elapsed, dt, reducedMotion);

      // Only show chamber exhibits near the camera so distant pieces never peek
      // through (e.g. the Laboratory core appearing behind the Arrival hologram).
      for (const g of [laboratory.group, experiments.group, journey.group, connection.group]) {
        g.visible = Math.abs(camera.position.z - 6.2 - g.position.z) < 12;
      }
      // 3D interactive rotation on IdentityCore (drag-to-orbit + subtle mouse tilt + transition spin)
      if (!reducedMotion && holoSpinBoostRef.current > 0.001) {
        drag.rotY += dt * holoSpinBoostRef.current;
      }
      hologram.group.rotation.y = THREE.MathUtils.lerp(
        hologram.group.rotation.y,
        drag.rotY + pointer.x * (reducedMotion ? 0 : 0.25),
        0.07
      );
      hologram.group.rotation.x = THREE.MathUtils.lerp(
        hologram.group.rotation.x,
        drag.rotX - pointer.y * (reducedMotion ? 0 : 0.16),
        0.07
      );
      hologram.update(elapsed, dt, reducedMotion);
      laboratory.update(elapsed, dt, reducedMotion);

      // Laboratory hover (one raycast per frame at most) + tooltip placement
      if (inLab() && laboratory.group.visible) {
        let hov = -1;
        if (hoverNdc && !(drag.active && drag.moved)) {
          ndc.x = (hoverNdc.x / window.innerWidth) * 2 - 1;
          ndc.y = -(hoverNdc.y / window.innerHeight) * 2 + 1;
          raycaster.setFromCamera(ndc, camera);
          hov = laboratory.hitTest(raycaster);
        }
        laboratory.setHovered(hov);
        domEl.style.cursor = drag.active && drag.moved ? 'grabbing' : hov >= 0 ? 'pointer' : 'grab';
        const show = hov >= 0 ? hov : laboratory.selected;
        renderTip(show);
        if (show >= 0) {
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          const s = laboratory.nodeScreen(show, camera, w, h);
          // place on the far side of the node, away from the core
          const offX = s.rightOfCore ? 22 : -22;
          tip.style.transform = `translate(${s.x + offX}px, ${s.y}px) translate(${s.rightOfCore ? '0' : '-100%'}, -50%)`;
        }
      } else {
        renderTip(-1);
        if (laboratory.hovered >= 0) laboratory.setHovered(-1);
        if (inConn() && connection.group.visible) {
          let connHov = -1;
          if (hoverNdc && !(drag.active && drag.moved)) {
            ndc.x = (hoverNdc.x / window.innerWidth) * 2 - 1;
            ndc.y = -(hoverNdc.y / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(ndc, camera);
            connHov = connection.hitTest(raycaster);
          }
          connection.setHovered(connHov);
          domEl.style.cursor = connHov >= 0 ? 'pointer' : '';
        } else {
          connection.setHovered(-1);
          domEl.style.cursor = inExp() ? (drag.active && drag.moved ? 'grabbing' : 'grab') : '';
        }
      }
      experiments.update(dt, elapsed, reducedMotion);

      // Update Experiments 3D-to-2D overlay (annotations, dimensions, constellation beam)
      if (inExp() && experiments.group.visible && window.innerWidth > 860) {
        expOverlay.classList.add('is-visible');
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const frame = experiments.projectOverlay(camera, w, h);

        // Constellation beam from selected 3D object (right) to the right edge of the detail panel
        if (frame.mode === 'constellation' && frame.selectedConstellationPoint) {
          const panel = document.querySelector('.exp-detail-panel');
          if (panel) {
            const rect = panel.getBoundingClientRect();
            const sx = frame.selectedConstellationPoint.x;
            const sy = frame.selectedConstellationPoint.y;
            const tx = rect.right;
            const ty = rect.top + Math.min(82, rect.height * 0.24);
            const midX = tx + (sx - tx) * 0.45;
            expBeamPath.setAttribute('d', `M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ty} L ${tx} ${ty}`);
            expBeamDot.setAttribute('cx', String(sx));
            expBeamDot.setAttribute('cy', String(sy));
            expSvg.style.opacity = '1';
          } else {
            expSvg.style.opacity = '0';
          }
        } else {
          expSvg.style.opacity = '0';
        }

        // Rebuild tag DOM only when mode/labels change, then update transforms imperatively
        const sig = `${frame.mode}|${frame.annotations.map((a) => a.label).join(',')}|${frame.dimensions.map((d) => d.label).join(',')}`;
        if (sig !== lastTagSignature) {
          lastTagSignature = sig;
          expTagsLayer.innerHTML = '';
          frame.annotations.forEach((a) => {
            const el = document.createElement('div');
            el.className = `exp-3d-tag is-${a.side} is-mode-${frame.mode}`;
            el.dataset.id = a.id;
            const title = document.createElement('strong');
            title.textContent = a.label;
            el.appendChild(title);
            if (a.sublabel) {
              const sub = document.createElement('span');
              sub.textContent = a.sublabel;
              el.appendChild(sub);
            }
            expTagsLayer.appendChild(el);
          });
          frame.dimensions.forEach((d) => {
            const el = document.createElement('div');
            el.className = 'exp-3d-dim';
            el.dataset.id = d.id;
            el.textContent = d.label;
            expTagsLayer.appendChild(el);
          });
        }

        frame.annotations.forEach((a) => {
          const el = expTagsLayer.querySelector(`[data-id="${a.id}"]`) as HTMLElement | null;
          if (el) {
            const xOff = a.side === 'right' ? 14 : -14;
            const xAlign = a.side === 'right' ? '0%' : '-100%';
            el.style.transform = `translate(${a.x + xOff}px, ${a.y}px) translate(${xAlign}, -50%)`;
          }
        });
        frame.dimensions.forEach((d) => {
          const el = expTagsLayer.querySelector(`[data-id="${d.id}"]`) as HTMLElement | null;
          if (el) {
            el.style.transform = `translate(${d.x}px, ${d.y}px) translate(-50%, -50%)`;
          }
        });
      } else {
        expOverlay.classList.remove('is-visible');
      }
      journey.update(elapsed, stateRef.current.activeJourneyIndex, reducedMotion);
      connection.update(elapsed, dt, stateRef.current.activeChannelIndex, reducedMotion);

      const targetCamX = pointer.x * (reducedMotion ? 0 : 0.42);
      const targetCamY = 1.35 - pointer.y * (reducedMotion ? 0 : 0.2);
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
      galleryEnv.dispose();
      experiments.dispose();
      gsap.killTweensOf(holoState);
      hologram.dispose();
      laboratory.dispose();
      connection.dispose();
      tip.remove();
      expOverlay.remove();
      bordeauxColor.dispose();
      bordeauxNormal.dispose();
      bordeauxRough.dispose();
      bordeauxMetal.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) container.removeChild(domEl);
    };
  }, [reducedMotion]);

  // GSAP Camera & Hologram Choreography on Chamber Change
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const prevChamber = prevChamberRef.current;
    prevChamberRef.current = activeChamber;

    const chamber = CHAMBERS.find((c) => c.id === activeChamber) || CHAMBERS[0];
    if (activeChamber === 'connection' && startConnRevealRef.current) {
      startConnRevealRef.current(reducedMotion, callbacksRef.current.onConnMilestoneRevealed);
    }
    const targetZ = chamber.z + 6.2;
    const lookZ = chamber.z - 4.0;
    const aspect = window.innerWidth / window.innerHeight;
    const holoTarget = resolveHoloStage(activeChamber, aspect);

    // Cancel any active Arrival<->Identity timeline or tweens so repeated inputs never collide
    if (transitionTlRef.current) {
      transitionTlRef.current.kill();
      transitionTlRef.current = null;
    }
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(lookTargetRef.current);
    gsap.killTweensOf(holoStateRef.current);
    gsap.killTweensOf(holoSpinBoostRef);

    if (reducedMotion) {
      holoSpinBoostRef.current = 0;
      camera.position.z = targetZ;
      lookTargetRef.current.set(0, 0.45, lookZ);
      Object.assign(holoStateRef.current, holoTarget);
      return;
    }

    // Special Cinematic Transition: Page 1 (Arrival) -> Page 2 (Identity)
    if (prevChamber === 'arrival' && activeChamber === 'identity') {
      const midScale = holoTarget.scale * 1.06;
      const tl = gsap.timeline({
        onComplete: () => {
          holoSpinBoostRef.current = 0;
          transitionTlRef.current = null;
        },
      });
      transitionTlRef.current = tl;

      tl.to(camera.position, { z: targetZ, duration: 1.75, ease: 'power3.inOut' }, 0)
        .to(lookTargetRef.current, { z: lookZ, duration: 1.75, ease: 'power3.inOut' }, 0)
        .to(
          holoStateRef.current,
          {
            x: holoTarget.x,
            y: holoTarget.y + 0.04,
            z: holoTarget.z + 1.5,
            scale: midScale,
            opacity: Math.min(1, holoTarget.opacity + 0.24),
            glow: Math.min(1, holoTarget.glow + 0.3),
            duration: 1.1,
            ease: 'power2.inOut',
          },
          0.08
        )
        .to(holoSpinBoostRef, { current: 0.45, duration: 0.55, ease: 'power2.out' }, 0.15)
        .to(
          holoStateRef.current,
          {
            ...holoTarget,
            duration: 0.75,
            ease: 'power2.out',
          },
          1.18
        )
        .to(holoSpinBoostRef, { current: 0, duration: 0.7, ease: 'power2.out' }, 1.15);
      return;
    }

    // Smooth Reverse Transition: Page 2 (Identity) -> Page 1 (Arrival)
    if (prevChamber === 'identity' && activeChamber === 'arrival') {
      const tl = gsap.timeline({
        onComplete: () => {
          holoSpinBoostRef.current = 0;
          transitionTlRef.current = null;
        },
      });
      transitionTlRef.current = tl;

      tl.to(camera.position, { z: targetZ, duration: 1.45, ease: 'power3.inOut' }, 0)
        .to(lookTargetRef.current, { z: lookZ, duration: 1.45, ease: 'power3.inOut' }, 0)
        .to(holoStateRef.current, { ...holoTarget, duration: 1.55, ease: 'power2.inOut' }, 0);
      return;
    }

    // Standard choreography for all other chamber transitions
    holoSpinBoostRef.current = 0;
    gsap.to(camera.position, { z: targetZ, duration: 1.25, ease: 'power3.inOut' });
    gsap.to(lookTargetRef.current, { z: lookZ, duration: 1.25, ease: 'power3.inOut' });
    gsap.to(holoStateRef.current, {
      ...holoTarget,
      duration: 1.6,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }, [activeChamber, reducedMotion]);

  // Sync selected Laboratory node with 3D network
  useEffect(() => {
    // When activeTechIndex changes from HUD (e.g. close button), keep 3D selection synced
    if (setLabSelectedRef.current) setLabSelectedRef.current(activeTechIndex);
  }, [activeTechIndex]);
  useEffect(() => {
    if (triggerAssemblyRef.current) {
      triggerAssemblyRef.current(
        activeProjectIndex,
        reducedMotion,
        callbacksRef.current.onProjectAssembled
      );
    }
  }, [activeProjectIndex, reducedMotion]);

  // Sync Experiments visualization mode
  useEffect(() => {
    if (setExpModeRef.current) {
      setExpModeRef.current(experimentMode, reducedMotion);
    }
  }, [experimentMode, reducedMotion]);

  // Sync selected Living Journey Map milestone with 3D spline
  useEffect(() => {
    if (setConnSelectedRef.current) setConnSelectedRef.current(activeConnMilestone);
  }, [activeConnMilestone]);

  // Sync Experiments Architecture explode/assemble state
  useEffect(() => {
    if (setExpExplodedRef.current) {
      setExpExplodedRef.current(experimentExploded);
    }
  }, [experimentExploded]);

  return <div ref={containerRef} className="world-canvas" />;
}
