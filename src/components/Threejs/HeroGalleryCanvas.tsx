import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MATERIAL_BASE = '/assets/materials/bordeaux/metal-058-a/';

export function HeroGalleryCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#090A0E', 7, 14);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 30);
    camera.position.set(0, 0.15, 6.25);

    // Self-contained studio environment tuned so Bordeaux albedo remains rich, not washed-out chrome
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.28;

    // 3-Point Museum Spotlighting
    const ambient = new THREE.AmbientLight('#142238', 0.45);
    scene.add(ambient);

    const keySpot = new THREE.SpotLight('#E5E0DC', 45, 18, Math.PI / 4, 0.8, 1.5);
    keySpot.position.set(4.2, 5.2, 5.4);
    keySpot.castShadow = true;
    scene.add(keySpot);

    const navyFill = new THREE.DirectionalLight('#4A6B94', 1.6);
    navyFill.position.set(-5, 2, 3);
    scene.add(navyFill);

    const bordeauxRim = new THREE.PointLight('#85283B', 14, 12, 1.5);
    bordeauxRim.position.set(2.2, -1.4, -3.0);
    scene.add(bordeauxRim);

    const pewterRim = new THREE.PointLight('#92949B', 8, 10, 1.5);
    pewterRim.position.set(-2.6, 2.8, -2.2);
    scene.add(pewterRim);

    // Load Bordeaux Metal 058 A PBR Maps
    const loader = new THREE.TextureLoader();
    const configureTex = (tex: THREE.Texture, isColor = false) => {
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 1.5);
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return tex;
    };

    const colorMap = configureTex(loader.load(`${MATERIAL_BASE}bordeaux-color-2k.jpg`), true);
    const normalMap = configureTex(loader.load(`${MATERIAL_BASE}metal-058-normal-gl-2k.jpg`));
    const roughnessMap = configureTex(loader.load(`${MATERIAL_BASE}metal-058-roughness-2k.jpg`));
    const metalnessMap = configureTex(loader.load(`${MATERIAL_BASE}metal-058-metalness-2k.jpg`));

    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(0.32, 0.08, 0);
    scene.add(sculptureGroup);

    // Primary Bordeaux Metal 058 A Kinetic Monolith
    const coreGeo = new THREE.TorusKnotGeometry(0.96, 0.31, 220, 48, 2, 3);
    const coreMat = new THREE.MeshPhysicalMaterial({
      map: colorMap,
      normalMap,
      normalMapType: THREE.TangentSpaceNormalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap,
      metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      emissive: '#1E060B',
      emissiveIntensity: 0.28,
      clearcoat: 0.15,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.45,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    sculptureGroup.add(coreMesh);

    // Outer Pewter Gimbal Ring
    const outerRingGeo = new THREE.TorusGeometry(1.92, 0.022, 24, 140);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: '#92949B',
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.25,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    sculptureGroup.add(outerRing);

    // Inner Crimson Silk Ring
    const innerRingGeo = new THREE.TorusGeometry(1.58, 0.015, 18, 120);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: '#85283B',
      metalness: 0.85,
      roughness: 0.28,
      emissive: '#250B11',
      emissiveIntensity: 0.45,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    sculptureGroup.add(innerRing);

    // Obsidian Architectural Plinth
    const plinthGeo = new THREE.CylinderGeometry(1.32, 1.52, 0.14, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#090A0E',
      metalness: 0.45,
      roughness: 0.55,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, -1.98, 0);
    plinth.receiveShadow = true;
    sculptureGroup.add(plinth);

    const plinthTrimGeo = new THREE.TorusGeometry(1.32, 0.008, 12, 96);
    const plinthTrimMat = new THREE.MeshStandardMaterial({
      color: '#521522',
      metalness: 0.9,
      roughness: 0.25,
    });
    const plinthTrim = new THREE.Mesh(plinthTrimGeo, plinthTrimMat);
    plinthTrim.rotation.x = Math.PI / 2;
    plinthTrim.position.set(0, -1.9, 0);
    sculptureGroup.add(plinthTrim);

    // Pointer Parallax
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation Loop (renders static frame when prefers-reduced-motion is active)
    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        coreMesh.rotation.y += delta * 0.24;
        coreMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.16;
        coreMesh.position.y = Math.sin(elapsed * 0.85) * 0.07;

        outerRing.rotation.z -= delta * 0.14;
        outerRing.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.25) * 0.08;

        innerRing.rotation.y += delta * 0.18;
        innerRing.rotation.z = -Math.PI / 4 + Math.cos(elapsed * 0.3) * 0.1;

        sculptureGroup.rotation.y = THREE.MathUtils.lerp(
          sculptureGroup.rotation.y,
          pointer.x * 0.32,
          0.05
        );
        sculptureGroup.rotation.x = THREE.MathUtils.lerp(
          sculptureGroup.rotation.x,
          -pointer.y * 0.2,
          0.05
        );
      } else {
        outerRing.rotation.x = Math.PI / 3;
        innerRing.rotation.z = -Math.PI / 4;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      coreGeo.dispose();
      coreMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthTrimGeo.dispose();
      plinthTrimMat.dispose();
      colorMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      metalnessMap.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (!webglReady) {
    return (
      <div className="hero-sculpture-fallback" aria-hidden="true">
        <div className="fallback-monolith" />
      </div>
    );
  }

  return <div ref={containerRef} className="hero-canvas-stage" aria-hidden="true" />;
}
