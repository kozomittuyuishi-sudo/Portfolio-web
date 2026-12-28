import * as THREE from 'three';
import { buildIdentityCore } from './IdentityCore';
import { ALL_ARSENAL_TECH_NODES, ARSENAL_NODES } from '../LaboratoryArsenal';

export interface TechNodeData {
  name: string;
  group: string;
  role: string;
}

export const VERIFIED_TECH_NODES: TechNodeData[] = ALL_ARSENAL_TECH_NODES.map((t) => ({
  name: t.name,
  group: t.subgroupTitle ? `${t.categoryLabel} · ${t.subgroupTitle}` : t.categoryLabel,
  role: ARSENAL_NODES[t.categoryIndex]?.summary ?? '',
}));

export function projectsUsing(_tech: TechNodeData): string[] {
  return [];
}

/**
 * Chamber 03 — Laboratory: 36-Node Core-to-Node Star Topology
 * Every specified tech stack item, AI tool, dev agent, and workflow environment
 * is an independent 3D satellite sphere wired directly to the central compact JARVIS core
 * (zero node-to-node edges).
 */
export function buildLaboratoryNetwork(scene: THREE.Scene, opts: { quality?: number } = {}) {
  const group = new THREE.Group();
  const basePos = new THREE.Vector3(0.2, 0.48, -37);
  group.position.copy(basePos);
  scene.add(group);

  const network = new THREE.Group();
  network.rotation.order = 'XYZ';
  group.add(network);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T) => {
    disposables.push(o);
    return o;
  };

  // 1. Independent Compact JARVIS IdentityCore as Central Core
  const core = buildIdentityCore(scene, {
    colorMode: 'red',
    quality: (opts.quality ?? 1) * 0.5,
    addLight: false,
  });
  core.group.scale.setScalar(0.36);
  network.add(core.group);

  const labLight = new THREE.PointLight('#E11D48', 7, 12, 1.5);
  group.add(labLight);

  // 2. Neat North / East / South / West Quadrant Division for all 36 nodes
  // NORTH (+Y): Programming (0), CS (1), Systems (4), Workflow (6) -> 9 nodes
  // EAST  (+X): Web & Application Engineering (2) -> 10 nodes
  // SOUTH (-Y): Frameworks & 3D Development (3) -> 4 nodes
  // WEST  (-X): AI Development Ecosystem (5) -> 13 nodes
  const count = ALL_ARSENAL_TECH_NODES.length; // 36
  const quadrants = [
    { cats: new Set([0, 1, 4, 6]), centerAngle: Math.PI / 2, span: 1.05, rInner: 1.55, rOuter: 2.25 }, // NORTH
    { cats: new Set([2]), centerAngle: 0, span: 1.08, rInner: 1.62, rOuter: 2.34 }, // EAST
    { cats: new Set([3]), centerAngle: -Math.PI / 2, span: 0.82, rInner: 1.85, rOuter: 1.85 }, // SOUTH
    { cats: new Set([5]), centerAngle: Math.PI, span: 1.14, rInner: 1.68, rOuter: 2.42 }, // WEST
  ];

  const nodePos: THREE.Vector3[] = new Array(count);
  quadrants.forEach((q) => {
    const indices = ALL_ARSENAL_TECH_NODES.map((t, i) => (q.cats.has(t.categoryIndex) ? i : -1)).filter(
      (i) => i >= 0
    );
    const useTwoRows = indices.length > 5;
    const innerCount = useTwoRows ? Math.floor(indices.length / 2) : indices.length;
    const outerCount = indices.length - innerCount;

    indices.forEach((nodeIdx, k) => {
      const isOuter = useTwoRows && k >= innerCount;
      const rowIdx = isOuter ? k - innerCount : k;
      const rowTotal = isOuter ? outerCount : innerCount;
      const t = rowTotal > 1 ? rowIdx / (rowTotal - 1) - 0.5 : 0;
      const angle = q.centerAngle + t * q.span;
      const r = isOuter ? q.rOuter : q.rInner;
      const z = (rowIdx % 2 === 0 ? 1 : -1) * (isOuter ? 0.22 : 0.12);
      nodePos[nodeIdx] = new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, z);
    });
  });

  // 3. Independent Satellite Spheres + Invisible Raycast Proxies
  const nodeGeo = track(new THREE.SphereGeometry(0.092, 24, 24));
  const nodeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 0.65,
    })
  );
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, count);
  nodes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  network.add(nodes);

  const hitGeo = track(new THREE.SphereGeometry(0.19, 10, 8));
  const hitMat = track(new THREE.MeshBasicMaterial());
  const hits = new THREE.InstancedMesh(hitGeo, hitMat, count);
  hits.visible = false;
  network.add(hits);

  // 4. Luminous Light-Beam Core-to-Node Spokes (36 direct beams, zero node-to-node edges)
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
    uniform float uTime;
    uniform float uSeed;
    uniform float uFocus;
    uniform float uIsOuter;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    void main() {
      float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
      float radial = pow(ndotv, uIsOuter > 0.5 ? 1.8 : 0.7);
      float head = fract(uTime * (0.3 + uSeed * 0.14) + uSeed * 6.0);
      float d = vUv.y - head;
      float surge = exp(-pow(d * 11.0, 2.0));

      vec3 crimson = vec3(0.882, 0.114, 0.282);
      vec3 pearl = vec3(0.898, 0.878, 0.863);
      vec3 col = mix(crimson, pearl, (uIsOuter > 0.5 ? 0.22 : 0.7) + surge * 0.45);
      float baseAlpha = uIsOuter > 0.5 ? 0.22 : 0.68;
      float alpha = radial * (baseAlpha + surge * 0.42) * uFocus;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
    }
  `;

  const up = new THREE.Vector3(0, 1, 0);
  const innerBeamMats: THREE.ShaderMaterial[] = [];
  const outerBeamMats: THREE.ShaderMaterial[] = [];
  const spokeSeeds: number[] = [];
  const spokeStarts: THREE.Vector3[] = [];
  const pulseGeo = track(new THREE.SphereGeometry(0.03, 8, 8));
  const pulseMat = track(new THREE.MeshBasicMaterial({ color: '#E5E0DC' }));
  const pulseMeshes: THREE.Mesh[] = [];

  nodePos.forEach((pos, i) => {
    const seed = (i + 1) / (count + 1);
    const dir = pos.clone().normalize();
    const startPt = dir.clone().multiplyScalar(0.32);
    const len = startPt.distanceTo(pos);

    const innerGeo = track(new THREE.CylinderGeometry(0.007, 0.007, len, 8));
    const innerMat = track(
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uFocus: { value: 1 }, uIsOuter: { value: 0 } },
      })
    );
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.copy(startPt).add(pos).multiplyScalar(0.5);
    innerMesh.quaternion.setFromUnitVectors(up, dir);
    network.add(innerMesh);

    const outerGeo = track(new THREE.CylinderGeometry(0.022, 0.022, len, 8));
    const outerMat = track(
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uFocus: { value: 1 }, uIsOuter: { value: 1 } },
      })
    );
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    outerMesh.position.copy(innerMesh.position);
    outerMesh.quaternion.copy(innerMesh.quaternion);
    network.add(outerMesh);

    innerBeamMats.push(innerMat);
    outerBeamMats.push(outerMat);
    spokeSeeds.push(seed);
    spokeStarts.push(startPt);

    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    network.add(pulse);
    pulseMeshes.push(pulse);
  });

  let hovered = -1;
  let selected = -1;
  let targetX = basePos.x;
  const nodeLevel = new Float32Array(count);
  const rot = { yaw: 0.22, pitch: -0.08, vYaw: 0, vPitch: 0, dragging: false };
  const PITCH_LIMIT = 0.85;

  const dummy = new THREE.Object3D();
  nodePos.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    hits.setMatrixAt(i, dummy.matrix);
    nodes.setMatrixAt(i, dummy.matrix);
  });
  hits.instanceMatrix.needsUpdate = true;
  nodes.instanceMatrix.needsUpdate = true;

  const baseColor = new THREE.Color('#85283B');
  const hotColor = new THREE.Color('#E5E0DC');
  const tmpC = new THREE.Color();
  const tmpV = new THREE.Vector3();

  return {
    group,
    nodeMeshes: [] as THREE.Mesh[],
    setViewport(heightPx: number, fovDeg: number) {
      core.setViewport(heightPx, fovDeg);
    },
    setLayout(aspect: number) {
      if (aspect < 0.85) {
        targetX = 0;
        group.position.set(0, 1.05, basePos.z);
        group.scale.setScalar(0.46);
      } else {
        targetX = selected >= 0 ? 1.65 : 0;
        group.position.y = basePos.y;
        group.scale.setScalar(1);
      }
    },
    hitTest(raycaster: THREE.Raycaster) {
      if (!group.visible) return -1;
      network.updateMatrixWorld(true);
      const res = raycaster.intersectObject(hits, false);
      return res.length ? (res[0].instanceId ?? -1) : -1;
    },
    setHovered(i: number) {
      hovered = i;
    },
    setSelected(i: number) {
      selected = i;
      if (window.innerWidth / window.innerHeight >= 0.85) {
        targetX = selected >= 0 ? 1.65 : 0;
      }
    },
    get hovered() {
      return hovered;
    },
    get selected() {
      return selected;
    },
    beginDrag() {
      rot.dragging = true;
      rot.vYaw = 0;
      rot.vPitch = 0;
    },
    dragBy(dxPx: number, dyPx: number) {
      const k = 0.006;
      rot.yaw += dxPx * k;
      rot.pitch = THREE.MathUtils.clamp(rot.pitch + dyPx * k, -PITCH_LIMIT, PITCH_LIMIT);
      rot.vYaw = dxPx * k;
      rot.vPitch = dyPx * k;
    },
    endDrag() {
      rot.dragging = false;
    },
    nodeScreen(i: number, camera: THREE.Camera, w: number, h: number) {
      tmpV.copy(nodePos[i]);
      network.localToWorld(tmpV);
      const worldX = tmpV.x;
      tmpV.project(camera);
      const coreWorld = new THREE.Vector3();
      network.getWorldPosition(coreWorld);
      return {
        x: (tmpV.x * 0.5 + 0.5) * w,
        y: (-tmpV.y * 0.5 + 0.5) * h,
        rightOfCore: worldX >= coreWorld.x,
        visible: tmpV.z < 1,
      };
    },
    update(elapsed: number, dt: number, reducedMotion: boolean) {
      if (!group.visible) return;
      core.update(elapsed, dt, reducedMotion);

      group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, reducedMotion ? 1 : 0.1);

      if (!rot.dragging) {
        const damp = Math.pow(0.04, dt);
        rot.vYaw *= damp;
        rot.vPitch *= damp;
        rot.yaw += rot.vYaw;
        rot.pitch = THREE.MathUtils.clamp(rot.pitch + rot.vPitch, -PITCH_LIMIT, PITCH_LIMIT);
        if (!reducedMotion && hovered < 0 && selected < 0) rot.yaw += dt * 0.05;
      }
      network.rotation.x = THREE.MathUtils.lerp(network.rotation.x, rot.pitch, 0.16);
      network.rotation.y = THREE.MathUtils.lerp(network.rotation.y, rot.yaw, 0.16);

      const hasFocus = hovered >= 0 || selected >= 0;
      const focusCat =
        selected >= 0
          ? ALL_ARSENAL_TECH_NODES[selected]?.categoryIndex
          : hovered >= 0
            ? ALL_ARSENAL_TECH_NODES[hovered]?.categoryIndex
            : -1;
      const lerpK = 1 - Math.pow(0.001, dt);

      for (let i = 0; i < count; i++) {
        const isFocus = i === hovered || i === selected;
        const sameCat = focusCat >= 0 && ALL_ARSENAL_TECH_NODES[i].categoryIndex === focusCat;
        const target = isFocus ? 1 : sameCat ? 0.65 : hasFocus ? 0.22 : 0.45;
        nodeLevel[i] += (target - nodeLevel[i]) * lerpK;

        const seed = spokeSeeds[i];
        const head = (elapsed * (0.3 + seed * 0.14) + seed * 6.0) % 1;
        pulseMeshes[i].position.lerpVectors(spokeStarts[i], nodePos[i], head);
        pulseMeshes[i].visible = !reducedMotion;

        const beamFocus = isFocus ? 1.4 : sameCat ? 0.85 : hasFocus ? 0.25 : 0.9;
        innerBeamMats[i].uniforms.uTime.value = elapsed;
        innerBeamMats[i].uniforms.uFocus.value = beamFocus;
        outerBeamMats[i].uniforms.uTime.value = elapsed;
        outerBeamMats[i].uniforms.uFocus.value = beamFocus;

        const pulse = !reducedMotion && head > 0.86 ? (1 - Math.abs(head - 0.93) / 0.07) * 0.32 : 0;
        const L = Math.min(1.2, nodeLevel[i] + pulse);
        dummy.position.copy(nodePos[i]);
        dummy.scale.setScalar(0.85 + L * 0.48);
        dummy.updateMatrix();
        nodes.setMatrixAt(i, dummy.matrix);

        tmpC.copy(baseColor).lerp(hotColor, Math.max(0, L - 0.35));
        nodes.setColorAt(i, tmpC);
      }
      nodes.instanceMatrix.needsUpdate = true;
      if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;

      labLight.intensity = 6.5 + (selected >= 0 ? 2 : 0);
    },
    dispose() {
      core.dispose();
      disposables.forEach((d) => d.dispose());
      nodes.dispose();
      hits.dispose();
      labLight.dispose();
      scene.remove(group);
    },
  };
}
