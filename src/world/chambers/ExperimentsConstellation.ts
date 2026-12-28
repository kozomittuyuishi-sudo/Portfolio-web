import * as THREE from 'three';
import gsap from 'gsap';
import { projects } from '../../data/projects';
import { loadOriginLabExhibit, type AssetLoadStatus } from '../assets/originLabLoader';

export type ExperimentMode = 'architecture' | 'constellation' | 'blueprint';

export interface ProjectedAnnotation {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  side: 'left' | 'right';
}

export interface ProjectedDimension {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface ExperimentsOverlayFrame {
  mode: ExperimentMode;
  selectedConstellationPoint: { x: number; y: number } | null;
  annotations: ProjectedAnnotation[];
  dimensions: ProjectedDimension[];
  assetStatus: AssetLoadStatus;
  assetName: string | null;
}

interface LayerSpec {
  name: string;
  role: string;
  shape: 'plate' | 'hex' | 'ring' | 'core' | 'array';
  radius: number;
  height: number;
  accent?: boolean;
}

interface ProjectExhibitSpec {
  layers: LayerSpec[];
  dims: { w: string; h: string; d: string };
}

const PROJECT_SPECS: Record<string, ProjectExhibitSpec> = {
  'ambient-guidance': {
    layers: [
      { name: 'Executive Core', role: 'Intent & Control', shape: 'hex', radius: 0.72, height: 0.14, accent: true },
      { name: 'Brain Dispatcher', role: 'Cognitive Routing', shape: 'ring', radius: 0.88, height: 0.11 },
      { name: 'Working Memory', role: 'Context Continuity', shape: 'array', radius: 0.82, height: 0.13, accent: true },
      { name: 'Response Engine', role: 'Ollama / OpenRouter', shape: 'plate', radius: 0.96, height: 0.12 },
      { name: 'Storage & Control', role: '16 Verified Modules', shape: 'plate', radius: 1.08, height: 0.15 },
    ],
    dims: { w: '216 MM', h: '5 LAYERS', d: '16 MOD' },
  },
  pluggit: {
    layers: [
      { name: 'LLM Recommender', role: 'Contribution Guide', shape: 'core', radius: 0.65, height: 0.16, accent: true },
      { name: 'Architecture Map', role: 'Graph Synthesis', shape: 'hex', radius: 0.86, height: 0.12 },
      { name: 'Commit Intelligence', role: 'History Analysis', shape: 'array', radius: 0.92, height: 0.13, accent: true },
      { name: 'Repo Ingestion', role: 'GitHub API', shape: 'plate', radius: 1.06, height: 0.14 },
    ],
    dims: { w: '212 MM', h: '4 LAYERS', d: 'API / LLM' },
  },
  'j-regulator': {
    layers: [
      { name: 'Recovery Governor', role: 'Fail-Safe Continuity', shape: 'ring', radius: 0.78, height: 0.13, accent: true },
      { name: 'Provider Router', role: 'Model Orchestration', shape: 'hex', radius: 0.9, height: 0.14, accent: true },
      { name: 'Mock-First Bus', role: 'Deterministic Paths', shape: 'array', radius: 0.88, height: 0.12 },
      { name: 'CLI Control Plane', role: 'Python Runtime', shape: 'plate', radius: 1.04, height: 0.14 },
    ],
    dims: { w: '208 MM', h: '4 LAYERS', d: 'ZERO-DROP' },
  },
  'dev-hub': {
    layers: [
      { name: 'Workspace UI', role: 'React + Vite', shape: 'plate', radius: 0.92, height: 0.11, accent: true },
      { name: 'Electron Bridge', role: 'Desktop Shell', shape: 'ring', radius: 0.84, height: 0.12 },
      { name: 'GitHub Sync', role: 'Repo Telemetry', shape: 'array', radius: 0.88, height: 0.12, accent: true },
      { name: 'SQLite Store', role: 'Local Index', shape: 'plate', radius: 1.02, height: 0.15 },
    ],
    dims: { w: '204 MM', h: '4 LAYERS', d: 'DESKTOP' },
  },
  skillbarter: {
    layers: [
      { name: 'Exchange UI', role: 'React + Tailwind', shape: 'plate', radius: 0.94, height: 0.11, accent: true },
      { name: 'Matching Layer', role: 'Peer Discovery', shape: 'hex', radius: 0.84, height: 0.13, accent: true },
      { name: 'Migration Core', role: 'TypeScript State', shape: 'ring', radius: 0.88, height: 0.12 },
      { name: 'Session Graph', role: 'Skill Ledger', shape: 'plate', radius: 1.02, height: 0.14 },
    ],
    dims: { w: '204 MM', h: '4 LAYERS', d: 'P2P WEB' },
  },
  'cloud-security': {
    layers: [
      { name: 'Incident Assist', role: 'Response Workflow', shape: 'core', radius: 0.68, height: 0.16, accent: true },
      { name: 'Signal Correlator', role: 'Anomaly Detection', shape: 'ring', radius: 0.9, height: 0.12, accent: true },
      { name: 'Telemetry Mesh', role: 'Cloud Monitors', shape: 'array', radius: 0.94, height: 0.13 },
      { name: 'Audit Foundation', role: 'Policy & Logs', shape: 'plate', radius: 1.06, height: 0.15 },
    ],
    dims: { w: '212 MM', h: '4 LAYERS', d: 'SEC-OPS' },
  },
  buildasset: {
    layers: [
      { name: 'Operations UI', role: 'React + Recharts', shape: 'plate', radius: 0.96, height: 0.11, accent: true },
      { name: 'Dispatch & Rental', role: 'Workflow Engine', shape: 'array', radius: 0.9, height: 0.13 },
      { name: 'Spring Boot SOA', role: 'REST Services', shape: 'hex', radius: 0.92, height: 0.14, accent: true },
      { name: 'PostgreSQL Core', role: 'Asset Registry', shape: 'plate', radius: 1.08, height: 0.16 },
    ],
    dims: { w: '216 MM', h: '4 LAYERS', d: 'FULL-STACK' },
  },
  prgstories: {
    layers: [
      { name: 'Editorial Canvas', role: 'Cinematic Reading', shape: 'plate', radius: 0.98, height: 0.1, accent: true },
      { name: 'Typography Engine', role: 'Custom Visual CSS', shape: 'ring', radius: 0.86, height: 0.11 },
      { name: 'Story Archive', role: 'React + Vite', shape: 'plate', radius: 1.02, height: 0.14, accent: true },
    ],
    dims: { w: '204 MM', h: '3 LAYERS', d: 'EDITORIAL' },
  },
  jarwis: {
    layers: [
      { name: 'Executive Planner', role: 'Local/Cloud Reasoning', shape: 'hex', radius: 0.76, height: 0.14, accent: true },
      { name: 'Memory & Continuity', role: 'Context Store', shape: 'ring', radius: 0.9, height: 0.12 },
      { name: 'Target Resolver', role: 'Directory Control', shape: 'array', radius: 0.94, height: 0.13, accent: true },
      { name: 'Python Runtime', role: 'Local-First OS', shape: 'plate', radius: 1.06, height: 0.15 },
    ],
    dims: { w: '214 MM', h: '4 LAYERS', d: 'LOCAL-OS' },
  },
  'aicte-chatbot': {
    layers: [
      { name: 'Web Chat UI', role: 'Offline Interface', shape: 'plate', radius: 0.92, height: 0.11, accent: true },
      { name: 'Flask Server', role: 'Local Routing', shape: 'hex', radius: 0.84, height: 0.13 },
      { name: 'Ollama Inference', role: 'Local Language Models', shape: 'core', radius: 0.68, height: 0.15, accent: true },
    ],
    dims: { w: '200 MM', h: '3 LAYERS', d: 'OFFLINE' },
  },
  'fashionsense-ai': {
    layers: [
      { name: 'Desktop Shell', role: 'Electron + React', shape: 'plate', radius: 0.96, height: 0.11, accent: true },
      { name: 'Stylist & Vision', role: 'Outfit Reasoning', shape: 'hex', radius: 0.86, height: 0.13, accent: true },
      { name: 'Wardrobe Memory', role: 'Flask + Python', shape: 'plate', radius: 1.04, height: 0.14 },
    ],
    dims: { w: '210 MM', h: '3 LAYERS', d: 'DESKTOP AI' },
  },
  muze: {
    layers: [
      { name: 'Muze Script AST', role: 'Structured Parser', shape: 'hex', radius: 0.78, height: 0.13, accent: true },
      { name: 'Compiler Pipeline', role: 'Scene Synthesis', shape: 'array', radius: 0.9, height: 0.13 },
      { name: 'Manim + FFmpeg', role: 'Visual Render Backend', shape: 'ring', radius: 0.96, height: 0.12, accent: true },
    ],
    dims: { w: '208 MM', h: '3 LAYERS', d: 'COMPILER' },
  },
  'carl-chronicles': {
    layers: [
      { name: 'Story Reader', role: 'Narrative Experience', shape: 'plate', radius: 0.96, height: 0.11, accent: true },
      { name: 'React Router', role: 'Story Navigation', shape: 'ring', radius: 0.84, height: 0.11 },
      { name: 'Vite Bundle', role: 'Frontend Runtime', shape: 'plate', radius: 1.02, height: 0.14 },
    ],
    dims: { w: '202 MM', h: '3 LAYERS', d: 'NARRATIVE' },
  },
  'big-daddy-worker': {
    layers: [
      { name: 'Planner & Research', role: 'Worker 1 & 2', shape: 'hex', radius: 0.78, height: 0.13, accent: true },
      { name: 'Builder & Integrator', role: 'Worker 3 & 4', shape: 'array', radius: 0.92, height: 0.13 },
      { name: 'Assembly & State', role: 'Worker 5 + Bus', shape: 'plate', radius: 1.06, height: 0.15, accent: true },
    ],
    dims: { w: '214 MM', h: '3 LAYERS', d: 'MULTI-AGENT' },
  },
  jairosh: {
    layers: [
      { name: '3D Saturn Orbit', role: 'Three.js + R3F', shape: 'ring', radius: 0.9, height: 0.12, accent: true },
      { name: 'Envelope & Reader', role: 'Interactive Library', shape: 'plate', radius: 0.94, height: 0.11 },
      { name: 'Motion & Vite', role: 'TypeScript Shell', shape: 'plate', radius: 1.04, height: 0.14, accent: true },
    ],
    dims: { w: '208 MM', h: '3 LAYERS', d: '3D ARCHIVE' },
  },
};

function getProjectSpec(slug: string): ProjectExhibitSpec {
  return PROJECT_SPECS[slug] || PROJECT_SPECS['ambient-guidance'];
}

function createLayerGeometry(layer: LayerSpec): THREE.BufferGeometry {
  switch (layer.shape) {
    case 'hex':
      return new THREE.CylinderGeometry(layer.radius, layer.radius * 1.04, layer.height, 6);
    case 'ring':
      return new THREE.TorusGeometry(layer.radius * 0.78, layer.height * 0.55, 14, 48);
    case 'core':
      return new THREE.OctahedronGeometry(layer.radius * 0.62, 0);
    case 'array':
      return new THREE.BoxGeometry(layer.radius * 1.65, layer.height, layer.radius * 1.3);
    case 'plate':
    default:
      return new THREE.BoxGeometry(layer.radius * 1.85, layer.height, layer.radius * 1.45);
  }
}

function createConstellationNodeGeometry(index: number): THREE.BufferGeometry {
  switch (index % 8) {
    case 0:
      return new THREE.SphereGeometry(0.22, 36, 36);
    case 1:
      return new THREE.CylinderGeometry(0.21, 0.21, 0.34, 6);
    case 2:
      return new THREE.CylinderGeometry(0.16, 0.22, 0.38, 32);
    case 3:
      return new THREE.BoxGeometry(0.38, 0.26, 0.14);
    case 4:
      return new THREE.TorusGeometry(0.2, 0.055, 20, 48);
    case 5:
      return new THREE.CylinderGeometry(0.24, 0.18, 0.22, 8);
    case 6:
      return new THREE.BoxGeometry(0.3, 0.3, 0.3);
    case 7:
    default:
      return new THREE.CylinderGeometry(0.24, 0.24, 0.12, 36);
  }
}

function attachRealisticDetail(
  mesh: THREE.Mesh,
  index: number,
  pewterMat: THREE.Material,
  crimsonMat: THREE.Material
) {
  switch (index % 8) {
    case 0: {
      // AG — Ambient Guidance: Dual machined gimbal rings around neural sphere
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.016, 14, 48), pewterMat);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 12, 48), crimsonMat);
      r1.rotation.x = Math.PI / 3;
      r2.rotation.y = Math.PI / 2.5;
      mesh.add(r1, r2);
      break;
    }
    case 1: {
      // Pluggit: Precision hex analyzer with top/bottom pewter collars & crimson ring
      const capGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.04, 6);
      const top = new THREE.Mesh(capGeo, pewterMat);
      top.position.y = 0.19;
      const bot = new THREE.Mesh(capGeo, pewterMat);
      bot.position.y = -0.19;
      const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 12, 36), crimsonMat);
      midRing.rotation.x = Math.PI / 2;
      mesh.add(top, bot, midRing);
      break;
    }
    case 2: {
      // J-Regulator: Turbine governor with central valve ring & 3 stabilizer fins
      const valve = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 12, 40), crimsonMat);
      valve.rotation.x = Math.PI / 2;
      mesh.add(valve);
      const finGeo = new THREE.BoxGeometry(0.03, 0.3, 0.14);
      for (let f = 0; f < 3; f++) {
        const a = (f / 3) * Math.PI * 2;
        const fin = new THREE.Mesh(finGeo, pewterMat);
        fin.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
        fin.rotation.y = -a;
        mesh.add(fin);
      }
      break;
    }
    case 3: {
      // Dev Hub: Layered workstation chassis with recessed glass screen & pewter bezel
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.04), pewterMat);
      bezel.position.z = 0.07;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.02), crimsonMat);
      screen.position.z = 0.095;
      mesh.add(bezel, screen);
      break;
    }
    case 4: {
      // SkillBarter: Interlocked perpendicular machined rings + central coupling core
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 18, 48), pewterMat);
      ring2.rotation.y = Math.PI / 2;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 24), crimsonMat);
      mesh.add(ring2, core);
      break;
    }
    case 5: {
      // Cloud Security: Octagonal sentinel dish with perimeter ring & beacon
      const perim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.014, 12, 48), pewterMat);
      perim.rotation.x = Math.PI / 2;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), crimsonMat);
      beacon.position.y = 0.16;
      mesh.add(perim, beacon);
      break;
    }
    case 6: {
      // BuildAsset: Stepped industrial plinth with pewter structural rails
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.38), pewterMat);
      plinth.position.y = -0.16;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), crimsonMat);
      cap.position.y = 0.18;
      mesh.add(plinth, cap);
      break;
    }
    case 7:
    default: {
      // prgstories: Optical lens/aperture housing
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 16, 48), pewterMat);
      lensRing.rotation.x = Math.PI / 2;
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), crimsonMat);
      glass.scale.set(1, 0.45, 1);
      mesh.add(lensRing, glass);
      break;
    }
  }
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

function projectToScreen(
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number } {
  const v = worldPos.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
  };
}

/**
 * Chamber 04 — Experiments: Three-Mode 3D Project Exhibition
 * 1. Architecture Mode: Interactive 3D exploded diagram with animated assembly/separation.
 * 2. Project Constellation Mode: All 8 projects orbiting a central core, linked to the detail panel.
 * 3. Engineering Blueprint Mode: Rotating technical CAD exhibit with outlines, scan plane, and dimensions.
 * Also supports loading custom GLB/GLTF exhibits from the OriginLab asset registry with graceful fallback.
 */
export function buildExperimentsConstellation(
  scene: THREE.Scene,
  bordeauxMat: THREE.Material,
  pewterMat: THREE.Material
) {
  const group = new THREE.Group();
  group.position.set(2.15, 0.42, -56);
  scene.add(group);

  const setLayout = (aspect: number) => {
    if (aspect < 0.95) {
      group.position.set(0, 0.42, -56);
      group.scale.setScalar(0.82);
    } else {
      // Position the 3D exhibition cleanly in the right-hand column, away from the left index + detail panel
      const xShift = THREE.MathUtils.clamp((aspect - 1.1) * 2.1 + 1.45, 1.55, 2.45);
      group.position.set(xShift, 0.42, -56);
      group.scale.setScalar(0.95);
    }
  };

  // Dedicated subtle lighting for the Experiments 3D exhibition
  const bordeauxKey = new THREE.PointLight('#C42B4B', 2.4, 14, 1.5);
  bordeauxKey.position.set(2.2, 2.4, 3.2);
  group.add(bordeauxKey);

  const rimLight = new THREE.PointLight('#7A8BA8', 2.4, 16, 1.4);
  rimLight.position.set(-2.6, -1.2, 2.4);
  group.add(rimLight);

  const specLight = new THREE.DirectionalLight('#E5E0DC', 1.8);
  specLight.position.set(2.5, 4.5, 4.0);
  group.add(specLight);

  // Interactive rotation pivot shared across modes (user drag-to-rotate)
  const pivot = new THREE.Group();
  group.add(pivot);

  const archGroup = new THREE.Group();
  const constellationGroup = new THREE.Group();
  const blueprintGroup = new THREE.Group();
  pivot.add(archGroup, constellationGroup, blueprintGroup);

  // Shared materials for the 3 modes
  const obsidianSlabMat = new THREE.MeshPhysicalMaterial({
    color: '#10121A',
    metalness: 0.65,
    roughness: 0.34,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });

  const bordeauxAccentMat = new THREE.MeshPhysicalMaterial({
    color: '#6E182B',
    emissive: '#3D0A16',
    emissiveIntensity: 0.55,
    metalness: 0.78,
    roughness: 0.26,
    clearcoat: 0.4,
  });

  const edgeCrimsonMat = new THREE.LineBasicMaterial({
    color: '#D64565',
    transparent: true,
    opacity: 0.85,
  });

  const edgePewterMat = new THREE.LineBasicMaterial({
    color: '#8E99AD',
    transparent: true,
    opacity: 0.52,
  });

  const blueprintFillMat = new THREE.MeshBasicMaterial({
    color: '#0B0D14',
    transparent: true,
    opacity: 0.72,
  });

  const blueprintEdgePrimary = new THREE.LineBasicMaterial({
    color: '#E04D6D',
    transparent: true,
    opacity: 0.92,
  });

  const blueprintEdgeSecondary = new THREE.LineBasicMaterial({
    color: '#9BA8BF',
    transparent: true,
    opacity: 0.55,
  });

  // State
  let currentMode: ExperimentMode = 'architecture';
  let currentProjectIndex = 0;
  let explodedTarget = 1; // 1 = exploded, 0 = assembled
  let autoCycleExplode = true;
  let explodeFactor = 1;
  let assetStatus: AssetLoadStatus = 'unconfigured';
  let assetName: string | null = null;
  let loadGeneration = 0;

  // Drag-to-rotate state with inertia
  let dragging = false;
  let rotY = 0.28;
  let rotX = 0.22;
  let velY = 0;
  let velX = 0;

  // Mode 1 (Architecture) references
  interface ArchLayerItem {
    mesh: THREE.Object3D;
    baseY: number;
    explodedY: number;
    spec: LayerSpec;
  }
  let archLayers: ArchLayerItem[] = [];
  let archPulses: { mesh: THREE.Mesh; speed: number; phase: number; x: number; z: number }[] = [];

  // Mode 2 (Constellation) references
  const pieceMeshes: THREE.Mesh[] = [];
  const constellationNodes: {
    pivot: THREE.Group;
    mesh: THREE.Mesh;
    halo: THREE.Mesh;
    basePos: THREE.Vector3;
    angle: number;
    radius: number;
    yOffset: number;
    mat: THREE.MeshPhysicalMaterial;
  }[] = [];
  let constellationCore: THREE.Mesh | null = null;
  let constellationOrbitRings: THREE.Mesh[] = [];

  // Mode 3 (Blueprint) references
  let blueprintScanPlane: THREE.Mesh | null = null;
  let blueprintScanRing: THREE.LineLoop | null = null;
  let blueprintLayerAnchors: { pos: THREE.Vector3; label: string; role: string }[] = [];
  let blueprintDimAnchors: { pos: THREE.Vector3; label: string }[] = [];

  // ---------------------------------------------------------------------------
  // BUILD MODE 2: PROJECT CONSTELLATION (persistent across project switches)
  // ---------------------------------------------------------------------------
  const buildConstellation = () => {
    // Realistic Central Precision Gyroscope Core
    const coreGroup = new THREE.Group();
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 48), bordeauxMat);
    const coreRingA = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 20, 96), pewterMat);
    const coreRingB = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.015, 16, 96), pewterMat);
    coreRingA.rotation.x = Math.PI / 3;
    coreRingB.rotation.y = Math.PI / 2.6;
    const glassShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: '#142238',
        metalness: 0.1,
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.22,
      })
    );
    coreGroup.add(coreSphere, coreRingA, coreRingB, glassShell);
    constellationGroup.add(coreGroup);
    constellationCore = coreSphere;

    // Two machined orbital calibration rings
    for (const [r, tiltX, tiltZ] of [
      [1.72, 1.32, 0.14],
      [2.05, 1.75, -0.22],
    ]) {
      const ringGeo = new THREE.TorusGeometry(r, 0.012, 12, 110);
      const ring = new THREE.Mesh(ringGeo, pewterMat);
      ring.rotation.set(tiltX, 0, tiltZ);
      constellationGroup.add(ring);
      constellationOrbitRings.push(ring);
    }

    // Individual realistic 3D machined artifacts for all 8 portfolio projects
    const count = projects.length;
    projects.forEach((proj, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const tier = idx % 2 === 0 ? 1 : -1;
      const radius = idx % 2 === 0 ? 1.72 : 2.02;
      const yOffset = tier * 0.44 + Math.sin(idx * 1.4) * 0.18;
      const basePos = new THREE.Vector3(
        Math.cos(angle) * radius,
        yOffset,
        Math.sin(angle) * radius * 0.72
      );

      const nodePivot = new THREE.Group();
      nodePivot.position.copy(basePos);

      const geo = createConstellationNodeGeometry(idx);
      const nodeMat = new THREE.MeshPhysicalMaterial({
        color: '#1A1D28',
        emissive: '#22060D',
        emissiveIntensity: 0.35,
        metalness: 0.86,
        roughness: 0.22,
        clearcoat: 0.65,
        clearcoatRoughness: 0.16,
      });

      const mesh = new THREE.Mesh(geo, nodeMat);
      mesh.userData = { type: 'projectPiece', index: idx, slug: proj.slug };
      attachRealisticDetail(mesh, idx, pewterMat, bordeauxAccentMat);
      nodePivot.add(mesh);

      // Selection halo ring
      const haloGeo = new THREE.TorusGeometry(0.46, 0.014, 12, 48);
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#D64565',
        transparent: true,
        opacity: 0,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI * 0.42;
      nodePivot.add(halo);

      // Curved machined conduit tube from central core to project artifact
      const midPt = basePos.clone().multiplyScalar(0.5);
      midPt.y += tier * 0.22;
      const linkCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), midPt, basePos.clone()]);
      const linkGeo = new THREE.TubeGeometry(linkCurve, 24, 0.008, 8, false);
      const linkMesh = new THREE.Mesh(
        linkGeo,
        new THREE.MeshStandardMaterial({
          color: '#7A1C32',
          emissive: '#3D0A16',
          emissiveIntensity: 0.4,
          metalness: 0.75,
          roughness: 0.3,
        })
      );
      constellationGroup.add(linkMesh);

      constellationGroup.add(nodePivot);
      pieceMeshes.push(mesh);
      constellationNodes.push({
        pivot: nodePivot,
        mesh,
        halo,
        basePos,
        angle,
        radius,
        yOffset,
        mat: nodeMat,
      });
    });
  };
  buildConstellation();

  // ---------------------------------------------------------------------------
  // BUILD MODE 1: ARCHITECTURE EXPLODED DIAGRAM (per selected project)
  // ---------------------------------------------------------------------------
  const rebuildArchitecture = (projectIndex: number, customAsset: THREE.Group | null) => {
    while (archGroup.children.length > 0) {
      const child = archGroup.children[0];
      archGroup.remove(child);
      disposeObject3D(child);
    }
    archLayers = [];
    archPulses = [];

    const proj = projects[projectIndex] || projects[0];
    const spec = getProjectSpec(proj.slug);

    if (customAsset) {
      // Mount custom OriginLab GLB/GLTF asset and separate its top-level children into layers
      const assetClone = customAsset.clone(true);
      archGroup.add(assetClone);
      const parts = assetClone.children[0]?.children?.length
        ? assetClone.children[0].children
        : [assetClone];
      const mid = (parts.length - 1) / 2;
      parts.forEach((part, idx) => {
        const layerSpec = spec.layers[idx % spec.layers.length];
        const baseY = part.position.y;
        const explodedY = baseY + (mid - idx) * 0.36;
        archLayers.push({ mesh: part, baseY, explodedY, spec: layerSpec });
      });
      return;
    }

    const layerCount = spec.layers.length;
    const mid = (layerCount - 1) / 2;

    // Vertical data-bus conduits connecting all layers
    const conduitCoords: [number, number][] = [
      [-0.56, -0.38],
      [0.56, -0.38],
      [-0.56, 0.38],
      [0.56, 0.38],
    ];
    conduitCoords.forEach(([cx, cz], i) => {
      const rodGeo = new THREE.CylinderGeometry(0.012, 0.012, 2.3, 8);
      const rodMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#8A1C32' : '#586378',
        transparent: true,
        opacity: 0.48,
      });
      const rod = new THREE.Mesh(rodGeo, rodMat);
      rod.position.set(cx, 0, cz);
      archGroup.add(rod);

      // Animated signal pulse traveling along conduit
      const pulseGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({ color: '#E85374' });
      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      pulse.position.set(cx, 0, cz);
      archGroup.add(pulse);
      archPulses.push({ mesh: pulse, speed: 0.75 + i * 0.14, phase: i * 1.4, x: cx, z: cz });
    });

    // Build each architectural layer
    spec.layers.forEach((layer, idx) => {
      const layerRoot = new THREE.Group();
      const geo = createLayerGeometry(layer);
      const mat = layer.accent ? bordeauxAccentMat.clone() : obsidianSlabMat.clone();
      const mesh = new THREE.Mesh(geo, mat);
      if (layer.shape === 'ring') {
        mesh.rotation.x = Math.PI / 2;
      }
      layerRoot.add(mesh);

      // Crisp metallic edge highlight
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        layer.accent ? edgeCrimsonMat : edgePewterMat
      );
      if (layer.shape === 'ring') {
        edges.rotation.x = Math.PI / 2;
      }
      layerRoot.add(edges);

      // Sub-module nodes on plate/array layers for architectural richness
      if (layer.shape === 'array' || layer.shape === 'plate') {
        const chipGeo = new THREE.BoxGeometry(0.18, 0.06, 0.18);
        for (let c = -1; c <= 1; c++) {
          const chip = new THREE.Mesh(chipGeo, c === 0 ? bordeauxMat : pewterMat);
          chip.position.set(c * 0.38, layer.height * 0.55, 0);
          layerRoot.add(chip);
        }
      }

      const baseY = (mid - idx) * 0.22;
      const explodedY = (mid - idx) * 0.58;
      layerRoot.position.y = THREE.MathUtils.lerp(baseY, explodedY, explodeFactor);

      archGroup.add(layerRoot);
      archLayers.push({ mesh: layerRoot, baseY, explodedY, spec: layer });
    });
  };

  // ---------------------------------------------------------------------------
  // BUILD MODE 3: ENGINEERING BLUEPRINT EXHIBIT (per selected project)
  // ---------------------------------------------------------------------------
  const rebuildBlueprint = (projectIndex: number, customAsset: THREE.Group | null) => {
    while (blueprintGroup.children.length > 0) {
      const child = blueprintGroup.children[0];
      blueprintGroup.remove(child);
      disposeObject3D(child);
    }
    blueprintLayerAnchors = [];
    blueprintDimAnchors = [];

    const proj = projects[projectIndex] || projects[0];
    const spec = getProjectSpec(proj.slug);

    // Graduated CAD Turntable Base
    const baseY = -1.28;
    for (const r of [1.48, 1.16, 0.72]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, baseY, Math.sin(a) * r));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
      blueprintGroup.add(new THREE.LineLoop(ringGeo, r === 1.48 ? blueprintEdgePrimary : blueprintEdgeSecondary));
    }

    // Cardinal axis ticks on the CAD turntable
    const tickPts: THREE.Vector3[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const inner = i % 6 === 0 ? 1.24 : 1.38;
      tickPts.push(
        new THREE.Vector3(Math.cos(a) * inner, baseY, Math.sin(a) * inner),
        new THREE.Vector3(Math.cos(a) * 1.48, baseY, Math.sin(a) * 1.48)
      );
    }
    const tickGeo = new THREE.BufferGeometry().setFromPoints(tickPts);
    blueprintGroup.add(new THREE.LineSegments(tickGeo, blueprintEdgeSecondary));

    // Technical Exhibit Geometry (either OriginLab GLB/GLTF with wireframe overlay or procedural CAD assembly)
    if (customAsset) {
      const bpAsset = customAsset.clone(true);
      bpAsset.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          mesh.material = blueprintFillMat;
          const wire = new THREE.LineSegments(
            new THREE.EdgesGeometry(mesh.geometry, 20),
            blueprintEdgePrimary
          );
          mesh.add(wire);
        }
      });
      blueprintGroup.add(bpAsset);
    } else {
      const layerCount = spec.layers.length;
      const mid = (layerCount - 1) / 2;
      spec.layers.forEach((layer, idx) => {
        const y = (mid - idx) * 0.44;
        const geo = createLayerGeometry(layer);
        const solid = new THREE.Mesh(geo, blueprintFillMat);
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          layer.accent ? blueprintEdgePrimary : blueprintEdgeSecondary
        );
        if (layer.shape === 'ring') {
          solid.rotation.x = Math.PI / 2;
          wire.rotation.x = Math.PI / 2;
        }
        solid.position.y = y;
        wire.position.y = y;
        blueprintGroup.add(solid, wire);

        // Anchor for technical label
        const side = idx % 2 === 0 ? 1 : -1;
        blueprintLayerAnchors.push({
          pos: new THREE.Vector3(side * (layer.radius * 0.95 + 0.12), y, 0),
          label: layer.name,
          role: layer.role,
        });
      });

      // Vertical spine centerline
      const spineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -1.25, 0),
        new THREE.Vector3(0, 1.25, 0),
      ]);
      blueprintGroup.add(new THREE.Line(spineGeo, blueprintEdgeSecondary));
    }

    // 3D CAD Dimension Lines (Height on right, Width on front-bottom)
    const dimPts: THREE.Vector3[] = [
      // Height dimension line (x = 1.45)
      new THREE.Vector3(1.45, -1.05, 0),
      new THREE.Vector3(1.45, 1.05, 0),
      new THREE.Vector3(1.36, -1.05, 0),
      new THREE.Vector3(1.54, -1.05, 0),
      new THREE.Vector3(1.36, 1.05, 0),
      new THREE.Vector3(1.54, 1.05, 0),
      // Width dimension line (y = -1.46)
      new THREE.Vector3(-1.12, -1.46, 0.85),
      new THREE.Vector3(1.12, -1.46, 0.85),
      new THREE.Vector3(-1.12, -1.38, 0.85),
      new THREE.Vector3(-1.12, -1.54, 0.85),
      new THREE.Vector3(1.12, -1.38, 0.85),
      new THREE.Vector3(1.12, -1.54, 0.85),
    ];
    const dimGeo = new THREE.BufferGeometry().setFromPoints(dimPts);
    blueprintGroup.add(new THREE.LineSegments(dimGeo, blueprintEdgePrimary));

    blueprintDimAnchors = [
      { pos: new THREE.Vector3(1.62, 0, 0), label: `H · ${spec.dims.h}` },
      { pos: new THREE.Vector3(0, -1.56, 0.85), label: `W · ${spec.dims.w}` },
      { pos: new THREE.Vector3(-1.45, 1.02, 0), label: `SPEC · ${spec.dims.d}` },
    ];

    // Animated horizontal scanning laser plane
    const scanGeo = new THREE.CircleGeometry(1.44, 48);
    const scanMat = new THREE.MeshBasicMaterial({
      color: '#D64565',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const scanPlane = new THREE.Mesh(scanGeo, scanMat);
    scanPlane.rotation.x = -Math.PI / 2;
    blueprintGroup.add(scanPlane);
    blueprintScanPlane = scanPlane;

    const scanRingPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      scanRingPts.push(new THREE.Vector3(Math.cos(a) * 1.44, 0, Math.sin(a) * 1.44));
    }
    const scanRing = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(scanRingPts),
      new THREE.LineBasicMaterial({ color: '#FF6B8A', transparent: true, opacity: 0.88 })
    );
    blueprintGroup.add(scanRing);
    blueprintScanRing = scanRing;
  };

  // Apply mode visibility with smooth GSAP transitions
  const applyModeVisibility = (mode: ExperimentMode, reducedMotion: boolean) => {
    const groups: Record<ExperimentMode, THREE.Group> = {
      architecture: archGroup,
      constellation: constellationGroup,
      blueprint: blueprintGroup,
    };

    (Object.keys(groups) as ExperimentMode[]).forEach((key) => {
      const g = groups[key];
      const active = key === mode;
      gsap.killTweensOf(g.scale);
      if (reducedMotion) {
        g.visible = active;
        g.scale.setScalar(active ? 1 : 0.001);
        return;
      }
      if (active) {
        g.visible = true;
        gsap.fromTo(
          g.scale,
          { x: 0.78, y: 0.78, z: 0.78 },
          { x: 1, y: 1, z: 1, duration: 0.55, ease: 'power3.out' }
        );
      } else {
        gsap.to(g.scale, {
          x: 0.72,
          y: 0.72,
          z: 0.72,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => {
            if (currentMode !== key) g.visible = false;
          },
        });
      }
    });
  };

  const setMode = (mode: ExperimentMode, reducedMotion = false) => {
    if (currentMode === mode) return;
    currentMode = mode;
    applyModeVisibility(mode, reducedMotion);
  };

  const setExploded = (exploded: boolean) => {
    autoCycleExplode = false;
    explodedTarget = exploded ? 1 : 0;
  };

  const triggerAssembly = (
    projectIndex: number,
    reducedMotion: boolean,
    onAssembled?: () => void
  ) => {
    currentProjectIndex = Math.max(0, Math.min(projects.length - 1, projectIndex));
    const proj = projects[currentProjectIndex];
    const gen = ++loadGeneration;

    // Immediately render procedural exhibit so switching is instant
    assetStatus = 'unconfigured';
    assetName = null;
    rebuildArchitecture(currentProjectIndex, null);
    rebuildBlueprint(currentProjectIndex, null);

    // Subtle entrance pulse when switching project
    if (!reducedMotion) {
      const activeGroup =
        currentMode === 'architecture'
          ? archGroup
          : currentMode === 'blueprint'
          ? blueprintGroup
          : null;
      if (activeGroup) {
        gsap.fromTo(
          activeGroup.scale,
          { x: 0.88, y: 0.88, z: 0.88 },
          { x: 1, y: 1, z: 1, duration: 0.42, ease: 'power2.out' }
        );
      }
    }

    // Attempt OriginLab GLB/GLTF load asynchronously (graceful fallback if unconfigured/unavailable)
    loadOriginLabExhibit(proj.slug, 2.0).then(({ asset, status }) => {
      if (gen !== loadGeneration) return;
      assetStatus = status;
      assetName = asset?.assetName ?? null;
      if (asset) {
        rebuildArchitecture(currentProjectIndex, asset.scene);
        rebuildBlueprint(currentProjectIndex, asset.scene);
      }
    });

    if (onAssembled) onAssembled();
  };

  // Initialize visibility
  archGroup.visible = true;
  constellationGroup.visible = false;
  blueprintGroup.visible = false;

  const beginDrag = () => {
    dragging = true;
    velX = 0;
    velY = 0;
  };

  const dragBy = (dx: number, dy: number) => {
    const dY = dx * 0.0085;
    const dX = dy * 0.0065;
    rotY += dY;
    rotX = THREE.MathUtils.clamp(rotX + dX, -0.75, 0.75);
    velY = dY;
    velX = dX;
  };

  const endDrag = () => {
    dragging = false;
  };

  const update = (dt: number, elapsed: number, reducedMotion: boolean) => {
    // Smooth drag inertia + gentle ambient rotation
    if (!dragging) {
      rotY += velY;
      rotX = THREE.MathUtils.clamp(rotX + velX, -0.75, 0.75);
      velY *= 0.92;
      velX *= 0.92;
      if (!reducedMotion) {
        const autoSpeed = currentMode === 'blueprint' ? 0.28 : currentMode === 'constellation' ? 0.14 : 0.18;
        rotY += dt * autoSpeed;
      }
    }
    pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, rotY, 0.14);
    pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, rotX, 0.14);

    // Mode 1: Architecture explode/assemble animation + signal pulses
    if (archGroup.visible) {
      const target =
        autoCycleExplode && !reducedMotion
          ? 0.55 + 0.45 * Math.sin(elapsed * 0.75)
          : explodedTarget;
      explodeFactor = THREE.MathUtils.lerp(explodeFactor, target, 0.08);
      archLayers.forEach((layer, idx) => {
        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.2 + idx * 0.7) * 0.025;
        layer.mesh.position.y =
          THREE.MathUtils.lerp(layer.baseY, layer.explodedY, explodeFactor) + floatY;
      });
      archPulses.forEach((p) => {
        const t = ((elapsed * p.speed + p.phase) % 2) - 1;
        p.mesh.position.y = t * 1.05;
      });
    }

    // Mode 2: Constellation orbital drift + selected project emphasis
    if (constellationGroup.visible) {
      if (constellationCore && !reducedMotion) {
        constellationCore.rotation.y = elapsed * 0.45;
        constellationCore.rotation.x = Math.sin(elapsed * 0.35) * 0.25;
      }
      constellationOrbitRings.forEach((r, i) => {
        if (!reducedMotion) r.rotation.z += dt * (i === 0 ? 0.16 : -0.11);
      });

      constellationNodes.forEach((node, idx) => {
        const isSelected = idx === currentProjectIndex;
        const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.15 + idx * 0.9) * 0.06;
        node.pivot.position.y = node.basePos.y + bob;

        const targetScale = isSelected ? 1.42 : 0.92;
        node.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        if (!reducedMotion) {
          node.mesh.rotation.y += dt * (isSelected ? 0.95 : 0.32);
          node.mesh.rotation.x += dt * (isSelected ? 0.45 : 0.14);
        }

        // Emissive Bordeaux glow on selected node
        node.mat.color.lerp(new THREE.Color(isSelected ? '#7D1930' : '#181A24'), 0.12);
        node.mat.emissive.lerp(new THREE.Color(isSelected ? '#C42B4B' : '#22060D'), 0.12);
        node.mat.emissiveIntensity = THREE.MathUtils.lerp(
          node.mat.emissiveIntensity,
          isSelected ? 0.95 : 0.28,
          0.12
        );

        const haloMat = node.halo.material as THREE.MeshBasicMaterial;
        haloMat.opacity = THREE.MathUtils.lerp(haloMat.opacity, isSelected ? 0.9 : 0, 0.14);
        if (isSelected && !reducedMotion) {
          node.halo.rotation.z = elapsed * 1.1;
        }
      });
    }

    // Mode 3: Blueprint scanning laser plane
    if (blueprintGroup.visible && blueprintScanPlane && blueprintScanRing) {
      const scanY = reducedMotion ? 0.1 : Math.sin(elapsed * 0.95) * 1.08;
      blueprintScanPlane.position.y = scanY;
      blueprintScanRing.position.y = scanY;
    }
  };

  const projectOverlay = (
    camera: THREE.Camera,
    width: number,
    height: number
  ): ExperimentsOverlayFrame => {
    const annotations: ProjectedAnnotation[] = [];
    const dimensions: ProjectedDimension[] = [];
    let selectedConstellationPoint: { x: number; y: number } | null = null;

    const worldPos = new THREE.Vector3();

    if (currentMode === 'architecture') {
      archLayers.forEach((layer, idx) => {
        const side = idx % 2 === 0 ? 'right' : 'left';
        const localOffset = new THREE.Vector3(
          side === 'right' ? layer.spec.radius * 0.95 : -layer.spec.radius * 0.95,
          0,
          0
        );
        layer.mesh.localToWorld(worldPos.copy(localOffset));
        const pt = projectToScreen(worldPos, camera, width, height);
        annotations.push({
          id: `arch-${idx}`,
          label: layer.spec.name,
          sublabel: layer.spec.role,
          x: pt.x,
          y: pt.y,
          side,
        });
      });
    } else if (currentMode === 'constellation') {
      const sel = constellationNodes[currentProjectIndex];
      if (sel) {
        sel.pivot.getWorldPosition(worldPos);
        selectedConstellationPoint = projectToScreen(worldPos, camera, width, height);
      }
    } else if (currentMode === 'blueprint') {
      blueprintLayerAnchors.forEach((a, idx) => {
        blueprintGroup.localToWorld(worldPos.copy(a.pos));
        const pt = projectToScreen(worldPos, camera, width, height);
        annotations.push({
          id: `bp-${idx}`,
          label: a.label,
          sublabel: a.role,
          x: pt.x,
          y: pt.y,
          side: a.pos.x >= 0 ? 'right' : 'left',
        });
      });
      blueprintDimAnchors.forEach((d, idx) => {
        blueprintGroup.localToWorld(worldPos.copy(d.pos));
        const pt = projectToScreen(worldPos, camera, width, height);
        dimensions.push({
          id: `dim-${idx}`,
          label: d.label,
          x: pt.x,
          y: pt.y,
        });
      });
    }

    return {
      mode: currentMode,
      selectedConstellationPoint,
      annotations,
      dimensions,
      assetStatus,
      assetName,
    };
  };

  const dispose = () => {
    disposeObject3D(archGroup);
    disposeObject3D(constellationGroup);
    disposeObject3D(blueprintGroup);
    obsidianSlabMat.dispose();
    bordeauxAccentMat.dispose();
    edgeCrimsonMat.dispose();
    edgePewterMat.dispose();
    blueprintFillMat.dispose();
    blueprintEdgePrimary.dispose();
    blueprintEdgeSecondary.dispose();
  };

  return {
    group,
    pieceMeshes,
    setLayout,
    setMode,
    setExploded,
    triggerAssembly,
    beginDrag,
    dragBy,
    endDrag,
    projectOverlay,
    update,
    dispose,
  };
}
