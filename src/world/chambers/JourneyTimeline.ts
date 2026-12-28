import * as THREE from 'three';

export interface JourneyMilestone {
  id: string;
  date: string;
  org: string;
  role: string;
  kind: 'LEADERSHIP' | 'PARTICIPATION & SHORTLIST';
  summary: string;
}

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'ricoz',
    date: 'SEP 2026 — PRESENT',
    org: 'RICOZ INNOVATION · VIZAG',
    role: 'UI/UX Head Developer',
    kind: 'LEADERSHIP',
    summary: 'UI/UX design and prototyping, alongside frontend development for applications and websites.',
  },
  {
    id: 'aicte',
    date: 'AICTE PROGRAM',
    org: 'AI CHATBOT INTERNSHIP',
    role: 'Team Lead · 5 members',
    kind: 'LEADERSHIP',
    summary: 'Led a five-member team through an AI chatbot internship project.',
  },
  {
    id: 'samsung',
    date: 'COMPETITION',
    org: 'SAMSUNG SOLVE FOR TOMORROW',
    role: 'Team Lead · 2 members',
    kind: 'LEADERSHIP',
    summary: 'Led a two-member team; cleared Phase 1.',
  },
  {
    id: 'sih',
    date: 'NATIONAL HACKATHON',
    org: 'SMART INDIA HACKATHON',
    role: 'Team Lead · 6 members',
    kind: 'LEADERSHIP',
    summary: 'Led a six-member team for the Smart India Hackathon.',
  },
  {
    id: 'infinity',
    date: '24-HOUR HACKATHON',
    org: 'INFINITY HACKATHON',
    role: 'Finalist · 4-member team',
    kind: 'PARTICIPATION & SHORTLIST',
    summary: 'Participated in a four-member team; shortlisted for the final round of a 24-hour hackathon.',
  },
];

/**
 * Chamber 05 — Journey: Milestone pillar geometry removed per user request;
 * preserves JOURNEY_MILESTONES data and shared IdentityCore presence.
 */
export function buildJourneyTimeline(scene: THREE.Scene, _bordeauxMat: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(1.85, -0.4, -76);
  scene.add(group);

  return {
    group,
    milestoneCores: [] as THREE.Mesh[],
    update: (_elapsed: number, _activeIndex: number, _reducedMotion: boolean) => {},
  };
}
