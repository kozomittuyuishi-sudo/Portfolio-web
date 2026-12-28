import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

export interface JourneyOption {
  id: string;
  num: string;
  tag: string;
  title: string;
  role: string;
  summary: string;
}

export const JOURNEY_OPTIONS: JourneyOption[] = [
  {
    id: 'ricoz',
    num: '01',
    tag: 'SEP 2026 — PRESENT · LEADERSHIP',
    title: 'Ricoz Innovation',
    role: 'UI/UX Head Developer · Vizag',
    summary:
      'UI/UX design and prototyping, alongside frontend development for applications and websites.',
  },
  {
    id: 'aicte',
    num: '02',
    tag: 'AICTE PROGRAM · LEADERSHIP',
    title: 'AI Chatbot Internship',
    role: 'Team Lead · 5 members',
    summary: 'Led a five-member team through an AI chatbot internship project.',
  },
  {
    id: 'samsung',
    num: '03',
    tag: 'COMPETITION · LEADERSHIP',
    title: 'Samsung Solve for Tomorrow',
    role: 'Team Lead · 2 members',
    summary: 'Led a two-member team; cleared Phase 1.',
  },
  {
    id: 'hackathons',
    num: '04',
    tag: 'HACKATHONS · LEAD & FINALIST',
    title: 'SIH & Infinity Hackathon',
    role: 'Team Lead (6) · Finalist (4)',
    summary:
      'Led a six-member team for Smart India Hackathon; shortlisted for the final round of the 24-hour Infinity Hackathon in a four-member team.',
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
  uniform float uFocus;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    // Soft edge falloff around cone silhouette & vertical distance attenuation
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float edge = pow(ndotv, 1.75);
    float vertical = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.35, 1.0 - vUv.y);
    float topGlow = pow(vUv.y, 3.0) * 0.38;

    vec3 bordeaux = vec3(0.52, 0.157, 0.231); // #85283B
    vec3 pearl = vec3(0.898, 0.878, 0.863);   // #E5E0DC
    vec3 col = mix(bordeaux, pearl, topGlow + edge * 0.28);

    float intensity = mix(0.28, 0.62, uFocus);
    float alpha = (edge * vertical * intensity) + topGlow * 0.35;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

interface JourneySpotlightProps {
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function JourneySpotlight({ activeIndex, onSelect }: JourneySpotlightProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [litIndex, setLitIndex] = useState<number | null>(null);
  const [touchPinned, setTouchPinned] = useState<number | null>(null);

  const targetStateRef = useRef({
    normX: 0, // -1..1 across stage width (0 = neutral center)
    normY: -0.25,
    focusTarget: 0, // 0 = neutral overhead, 1 = focused on a card
    curX: 0,
    curY: -0.25,
    curFocus: 0,
  });

  // Fixed overhead Three.js SpotLight + volumetric GLSL beam
  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = stage.clientWidth || 960;
    const h = stage.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 30);
    camera.position.set(0, 0, 7.5);

    // Fixed overhead Three.js SpotLight + Target
    const spotLight = new THREE.SpotLight('#E5E0DC', 28, 18, Math.PI / 5, 0.85, 1.3);
    spotLight.position.set(0, 3.1, 1.4);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -0.5, 0);
    scene.add(spotLight, spotTarget);
    spotLight.target = spotTarget;

    // Subtle Bordeaux fill
    const bordeauxFill = new THREE.PointLight('#85283B', 6, 12, 1.4);
    bordeauxFill.position.set(0, 2.8, 1.0);
    scene.add(bordeauxFill);

    // Pivot anchored at the fixed overhead light source (y = +2.55)
    const beamPivot = new THREE.Group();
    beamPivot.position.set(0, 2.55, 0);
    scene.add(beamPivot);

    const beamGeo = new THREE.ConeGeometry(1.65, 5.4, 36, 1, true);
    // Shift cone so apex is at the overhead fixture pivot (0, 0, 0)
    beamGeo.translate(0, -2.7, 0);
    const beamMat = new THREE.ShaderMaterial({
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uFocus: { value: 0 } },
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamPivot.add(beamMesh);

    // Visible overhead light source emitter
    const emitterGeo = new THREE.SphereGeometry(0.14, 24, 24);
    const emitterMat = new THREE.MeshBasicMaterial({ color: '#E5E0DC' });
    const emitter = new THREE.Mesh(emitterGeo, emitterMat);
    emitter.position.set(0, 2.55, 0.1);
    scene.add(emitter);

    const handleResize = () => {
      if (!stage) return;
      const nw = stage.clientWidth || 960;
      const nh = stage.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(stage);

    let raf = 0;
    const renderLoop = () => {
      raf = requestAnimationFrame(renderLoop);
      const st = targetStateRef.current;
      const k = reducedMotion ? 1 : 0.11;
      st.curX += (st.normX - st.curX) * k;
      st.curY += (st.normY - st.curY) * k;
      st.curFocus += (st.focusTarget - st.curFocus) * k;

      // Aim the fixed overhead SpotLight & volumetric beam toward the selected card
      const worldTargetX = st.curX * 3.8;
      const worldTargetY = st.curY * 1.4;
      spotTarget.position.set(worldTargetX, worldTargetY, 0);
      spotLight.intensity = 18 + st.curFocus * 18;

      const dx = worldTargetX - beamPivot.position.x;
      const dy = worldTargetY - beamPivot.position.y;
      const angleZ = Math.atan2(dx, -dy);
      beamPivot.rotation.z = angleZ;
      beamMesh.scale.set(1.15 - st.curFocus * 0.25, 1, 1);
      beamMat.uniforms.uFocus.value = st.curFocus;

      // Update CSS pool coordinates ONLY when aim changes (no per-pixel mouse updates)
      stage.style.setProperty('--pool-x', `${((st.curX * 0.5 + 0.5) * 100).toFixed(2)}%`);
      stage.style.setProperty('--pool-focus', st.curFocus.toFixed(3));

      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      beamGeo.dispose();
      beamMat.dispose();
      emitterGeo.dispose();
      emitterMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [reducedMotion]);

  const aimAtCard = (idx: number | null) => {
    const st = targetStateRef.current;
    if (idx === null) {
      st.normX = 0;
      st.normY = -0.25;
      st.focusTarget = 0;
      return;
    }
    const stage = stageRef.current;
    const card = cardRefs.current[idx];
    if (!stage || !card) return;
    const sRect = stage.getBoundingClientRect();
    const cRect = card.getBoundingClientRect();
    const cx = cRect.left - sRect.left + cRect.width / 2;
    const cy = cRect.top - sRect.top + cRect.height / 2;
    st.normX = (cx / sRect.width) * 2 - 1;
    st.normY = -((cy / sRect.height) * 2 - 1) * 0.6;
    st.focusTarget = 1;
  };

  const effectiveActive = litIndex ?? touchPinned;
  const hasActive = effectiveActive !== null;

  return (
    <div
      ref={stageRef}
      className={`journey-spotlight-stage ${hasActive ? 'has-active' : ''}`}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        setLitIndex(null);
        if (touchPinned === null) aimAtCard(null);
      }}
    >
      {/* Fixed Overhead Architectural Light Fixture */}
      <div className="journey-overhead-fixture" aria-hidden="true">
        <span className="fixture-housing" />
        <span className="fixture-lens" />
      </div>

      {/* Three.js Volumetric Overhead Spotlight Canvas */}
      <div ref={canvasHostRef} className="journey-spotlight-canvas" aria-hidden="true" />

      {/* Subtle Surface Pool under Selected Card */}
      <div className="journey-surface-pool" aria-hidden="true" />

      <div className="journey-spotlight-grid" role="listbox" aria-label="Engineering journey milestones">
        {JOURNEY_OPTIONS.map((opt, idx) => {
          const isLit = effectiveActive === idx;
          const isSubdued = hasActive && !isLit;
          return (
            <button
              key={opt.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={activeIndex === idx || isLit}
              className={`journey-spot-card ${isLit ? 'is-lit' : ''} ${isSubdued ? 'is-subdued' : ''}`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch') return;
                setTouchPinned(null);
                setLitIndex(idx);
                aimAtCard(idx);
                onSelect(idx);
              }}
              onFocus={() => {
                setLitIndex(idx);
                aimAtCard(idx);
                onSelect(idx);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
                  setLitIndex(null);
                  if (touchPinned === null) aimAtCard(null);
                }
              }}
              onClick={() => {
                const next = touchPinned === idx ? null : idx;
                setTouchPinned(next);
                setLitIndex(next);
                onSelect(idx);
                aimAtCard(next);
              }}
            >
              <div className="journey-spot-top">
                <span className="journey-spot-num">{opt.num}</span>
                <span className="journey-spot-tag">{opt.tag}</span>
              </div>
              <h3 className="journey-spot-title">{opt.title}</h3>
              <p className="journey-spot-role">{opt.role}</p>
              <p className="journey-spot-summary">{opt.summary}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
