import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getOriginLabAssetEntry, type OriginLabAssetEntry } from './originLabRegistry';

export type AssetLoadStatus = 'unconfigured' | 'loading' | 'loaded' | 'fallback';

export interface LoadedExhibitAsset {
  slug: string;
  assetName: string;
  scene: THREE.Group;
  entry: OriginLabAssetEntry;
}

const gltfLoader = new GLTFLoader();
const templateCache = new Map<string, THREE.Group | null>();
const inFlightLoads = new Map<string, Promise<THREE.Group | null>>();

/**
 * Normalize an imported GLTF/GLB scene so it is centered at the origin and
 * fits inside a target bounding sphere/box size, ready to mount in any exhibition mode.
 */
function normalizeImportedScene(
  root: THREE.Group,
  targetSize: number,
  entry: OriginLabAssetEntry
): THREE.Group {
  const wrapper = new THREE.Group();
  const clone = root.clone(true);

  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const fitScale = (targetSize / maxDim) * (entry.scale ?? 1);

  clone.position.sub(center);
  clone.scale.setScalar(fitScale);

  if (entry.offset) {
    clone.position.x += entry.offset[0];
    clone.position.y += entry.offset[1];
    clone.position.z += entry.offset[2];
  }

  wrapper.add(clone);
  return wrapper;
}

/**
 * Load a project's OriginLab GLB/GLTF exhibit asset if configured.
 * Returns `null` cleanly when unconfigured or unavailable so callers can
 * render their procedural fallback without errors.
 */
export async function loadOriginLabExhibit(
  projectSlug: string,
  targetSize = 2.0
): Promise<{ asset: LoadedExhibitAsset | null; status: AssetLoadStatus }> {
  const entry = getOriginLabAssetEntry(projectSlug);
  if (!entry || !entry.location || !entry.assetName) {
    return { asset: null, status: 'unconfigured' };
  }

  const cacheKey = `${projectSlug}::${entry.location}`;

  if (templateCache.has(cacheKey)) {
    const cached = templateCache.get(cacheKey);
    if (!cached) {
      return { asset: null, status: 'fallback' };
    }
    return {
      asset: {
        slug: projectSlug,
        assetName: entry.assetName,
        scene: normalizeImportedScene(cached, targetSize, entry),
        entry,
      },
      status: 'loaded',
    };
  }

  let pending = inFlightLoads.get(cacheKey);
  if (!pending) {
    pending = new Promise<THREE.Group | null>((resolve) => {
      gltfLoader.load(
        entry.location as string,
        (gltf) => {
          const root = gltf.scene || gltf.scenes?.[0] || null;
          templateCache.set(cacheKey, root);
          inFlightLoads.delete(cacheKey);
          resolve(root);
        },
        undefined,
        () => {
          // Graceful fallback when asset is missing, unreachable, or invalid
          templateCache.set(cacheKey, null);
          inFlightLoads.delete(cacheKey);
          resolve(null);
        }
      );
    });
    inFlightLoads.set(cacheKey, pending);
  }

  const loadedRoot = await pending;
  if (!loadedRoot) {
    return { asset: null, status: 'fallback' };
  }

  return {
    asset: {
      slug: projectSlug,
      assetName: entry.assetName,
      scene: normalizeImportedScene(loadedRoot, targetSize, entry),
      entry,
    },
    status: 'loaded',
  };
}
