/**
 * OriginLab 3D Asset Registry
 *
 * Maps portfolio project identifiers (slugs) to external GLB/GLTF 3D exhibit assets
 * stored in the user's OriginLab repository.
 *
 * Kept strictly separate from `src/data/projects.ts` so project metadata and
 * 3D asset delivery remain decoupled.
 *
 * All entries intentionally default to `null` until actual OriginLab asset names
 * and resolved URLs/paths are provided. When an entry is unconfigured or fails
 * to load, the Experiments exhibition falls back cleanly to its procedural 3D exhibit.
 */

export type AssetFormat = 'glb' | 'gltf';

export interface OriginLabAssetEntry {
  /** Identifiable asset name in the OriginLab repository (null until published). */
  assetName: string | null;
  /** Resolved URL or public path to the .glb / .gltf file (null until configured). */
  location: string | null;
  /** Expected 3D asset container format. */
  format: AssetFormat;
  /** Optional uniform scale multiplier applied after bounding-box normalization. */
  scale?: number;
  /** Optional local [x, y, z] offset applied after centering. */
  offset?: [number, number, number];
}

export const ORIGINLAB_ASSET_REGISTRY: Record<string, OriginLabAssetEntry> = {
  'ambient-guidance': {
    assetName: null,
    location: null,
    format: 'glb',
  },
  pluggit: {
    assetName: null,
    location: null,
    format: 'glb',
  },
  'j-regulator': {
    assetName: null,
    location: null,
    format: 'glb',
  },
  'dev-hub': {
    assetName: null,
    location: null,
    format: 'glb',
  },
  skillbarter: {
    assetName: null,
    location: null,
    format: 'glb',
  },
  'cloud-security': {
    assetName: null,
    location: null,
    format: 'glb',
  },
  buildasset: {
    assetName: null,
    location: null,
    format: 'glb',
  },
  prgstories: {
    assetName: null,
    location: null,
    format: 'glb',
  },
};

/**
 * Look up the OriginLab asset registration for a project slug.
 */
export function getOriginLabAssetEntry(projectSlug: string): OriginLabAssetEntry | null {
  return ORIGINLAB_ASSET_REGISTRY[projectSlug] ?? null;
}

/**
 * Register or update an OriginLab asset mapping at runtime or during app bootstrap.
 */
export function registerOriginLabAsset(
  projectSlug: string,
  entry: OriginLabAssetEntry
): void {
  ORIGINLAB_ASSET_REGISTRY[projectSlug] = { ...entry };
}
