import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { projects } from '../data/projects';

const MATERIAL_BASE = '/assets/materials/bordeaux/metal-058-a/';

export function CaseStudyView() {
  const { slug } = useParams();
  const idx = projects.findIndex((p) => p.slug === slug);
  const project = projects[idx];
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = stageRef.current;
    if (!container || !project) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const w = container.clientWidth || 420;
    const h = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 20);
    camera.position.set(0, 0.2, 4.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.35;

    scene.add(new THREE.AmbientLight('#142238', 0.6));
    const spot = new THREE.SpotLight('#E5E0DC', 35, 14, Math.PI / 4, 0.8);
    spot.position.set(3, 4, 4);
    scene.add(spot);
    const rim = new THREE.PointLight('#85283B', 10, 10);
    rim.position.set(-2, -1, -2);
    scene.add(rim);

    const loader = new THREE.TextureLoader();
    const colorMap = loader.load(`${MATERIAL_BASE}bordeaux-color-2k.jpg`);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    const normalMap = loader.load(`${MATERIAL_BASE}metal-058-normal-gl-2k.jpg`);
    const roughMap = loader.load(`${MATERIAL_BASE}metal-058-roughness-2k.jpg`);
    const metalMap = loader.load(`${MATERIAL_BASE}metal-058-metalness-2k.jpg`);

    const mat = new THREE.MeshPhysicalMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: roughMap,
      metalnessMap: metalMap,
      roughness: 1,
      metalness: 1,
      emissive: '#1E060B',
      emissiveIntensity: 0.25,
      envMapIntensity: 0.45,
    });

    const geos = [
      new THREE.TorusKnotGeometry(0.85, 0.26, 160, 36),
      new THREE.OctahedronGeometry(1.05, 0),
      new THREE.DodecahedronGeometry(0.95, 0),
      new THREE.BoxGeometry(1.3, 1.3, 1.3),
      new THREE.TorusGeometry(0.85, 0.26, 24, 72),
      new THREE.IcosahedronGeometry(0.98, 1),
      new THREE.CylinderGeometry(0.7, 0.9, 1.4, 6),
      new THREE.ConeGeometry(0.9, 1.5, 32),
    ];
    const mesh = new THREE.Mesh(geos[idx % geos.length], mat);
    scene.add(mesh);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      mesh.rotation.y += 0.008;
      mesh.rotation.x = Math.sin(Date.now() * 0.0008) * 0.2;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [idx, project]);

  if (!project) {
    return (
      <div className="case-world">
        <div className="case-shell">
          <span className="hud-eyebrow">404 / EXHIBIT NOT FOUND</span>
          <h1 className="hud-title">Not in the index.</h1>
          <Link className="btn-bordeaux" to="/">
            <ArrowLeft size={14} /> Return to 3D Gallery
          </Link>
        </div>
      </div>
    );
  }

  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  return (
    <div className="case-world">
      <div className="case-shell">
        <div className="case-nav">
          <Link className="btn-ghost" to="/">
            <ArrowLeft size={14} /> Back to 3D Exhibition
          </Link>
          <span className="hud-eyebrow">
            EXHIBIT {String(idx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </div>

        <div className="case-grid">
          <div className="case-info">
            <span className="hud-eyebrow">
              {project.eyebrow} · {project.category.toUpperCase()}
            </span>
            <h1 className="hud-title">{project.name}</h1>
            <p className="hud-lead">{project.description}</p>
            <p className="hud-body">{project.details}</p>
            {project.note && <div className="exp-arch-drawer">{project.note}</div>}
            <div className="lab-specimens" style={{ marginTop: 18 }}>
              {project.stack.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            {project.repo && (
              <div style={{ marginTop: 20 }}>
                <a
                  className="btn-bordeaux"
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  View GitHub Repository <ArrowRight size={14} />
                </a>
              </div>
            )}
          </div>

          <div className="case-artifact" ref={stageRef} aria-label={`3D artifact for ${project.name}`} />
        </div>

        <div className="case-pager">
          <Link to={`/project/${prev.slug}`}>
            <ArrowLeft size={14} /> {prev.name}
          </Link>
          <Link to={`/project/${next.slug}`}>
            {next.name} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
