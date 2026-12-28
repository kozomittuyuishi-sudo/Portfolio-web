import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildIdentityCore } from '../world/chambers/IdentityCore';

const stage = document.getElementById('stage')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#000000');
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 0.4, 5.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxDistance = 12;

const core = buildIdentityCore(scene, { scale: 1.6 });

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.55, 0.6, 0.15);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let useBloom = true;

const resize = () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  core.setViewport(h * renderer.getPixelRatio(), camera.fov);
};
window.addEventListener('resize', resize);
resize();

document.querySelectorAll<HTMLButtonElement>('button[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    core.setColorMode(btn.dataset.mode as 'cycle' | 'blue' | 'red');
    document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  });
});
const bloomBtn = document.getElementById('bloom')!;
bloomBtn.addEventListener('click', () => {
  useBloom = !useBloom;
  bloomBtn.setAttribute('aria-pressed', String(useBloom));
});

const params = new URLSearchParams(location.search);
const mode = params.get('mode');
if (mode === 'blue' || mode === 'red') core.setColorMode(mode);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fpsEl = document.getElementById('fps')!;
const clock = new THREE.Clock();
let frames = 0;
let acc = 0;

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  core.update(clock.elapsedTime, dt, reducedMotion);
  controls.update();
  if (useBloom) composer.render();
  else renderer.render(scene, camera);
  frames++;
  acc += dt;
  if (acc > 0.5) {
    fpsEl.textContent = `${Math.round(frames / acc)} fps`;
    frames = 0;
    acc = 0;
  }
});
