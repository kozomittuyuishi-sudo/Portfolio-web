import { useCallback, useEffect, useRef, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { CHAMBERS, WorldCanvas, type ChamberId } from './world/WorldCanvas';
import { type ExperimentMode } from './world/chambers/ExperimentsConstellation';
import { WorldHUD } from './world/WorldHUD';
import { CaseStudyView } from './world/CaseStudyView';

function WorldExperience() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeChamber, setActiveChamber] = useState<ChamberId>('arrival');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [experimentMode, setExperimentMode] = useState<ExperimentMode>('architecture');
  const [experimentExploded, setExperimentExploded] = useState(true);
  const [activeTechIndex, setActiveTechIndex] = useState(-1);
  const [activeJourneyIndex, setActiveJourneyIndex] = useState(0);
  const [activeChannelIndex, setActiveChannelIndex] = useState(0);
  const [connRevealedCount, setConnRevealedCount] = useState(0);
  const [activeConnMilestone, setActiveConnMilestone] = useState(-1);

  useEffect(() => {
    if (activeChamber === 'connection') {
      setActiveConnMilestone(-1);
    }
  }, [activeChamber]);

  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const stepChamber = useCallback((dir: 1 | -1) => {
    setActiveChamber((prev) => {
      const idx = CHAMBERS.findIndex((c) => c.id === prev);
      const nextIdx = Math.min(CHAMBERS.length - 1, Math.max(0, idx + dir));
      return CHAMBERS[nextIdx].id;
    });
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      const scrollable = target?.closest(
        '.chamber-panel, .journey-chamber-shell, .exp-index-shell, .exp-rows-col, .exp-detail-panel'
      ) as HTMLElement | null;
      if (scrollable) {
        const canScroll = scrollable.scrollHeight > scrollable.clientHeight + 2;
        if (canScroll) {
          const atTop = scrollable.scrollTop <= 1 && e.deltaY < 0;
          const atBottom =
            scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1 && e.deltaY > 0;
          if (!atTop && !atBottom) return;
        }
      }
      if (Math.abs(e.deltaY) < 22) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 650) return;
      wheelLockRef.current = now;
      stepChamber(e.deltaY > 0 ? 1 : -1);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [stepChamber]);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(dy) > 48) stepChamber(dy > 0 ? 1 : -1);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [stepChamber]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        stepChamber(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepChamber(-1);
      } else if (/^[1-6]$/.test(e.key)) {
        const target = CHAMBERS[Number(e.key) - 1];
        if (target) setActiveChamber(target.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepChamber]);

  return (
    <div className="world-shell">
      <WorldCanvas
        activeChamber={activeChamber}
        activeProjectIndex={activeProjectIndex}
        experimentMode={experimentMode}
        experimentExploded={experimentExploded}
        activeTechIndex={activeTechIndex}
        activeJourneyIndex={activeJourneyIndex}
        activeChannelIndex={activeChannelIndex}
        activeConnMilestone={activeConnMilestone}
        reducedMotion={reducedMotion}
        onSelectProject={setActiveProjectIndex}
        onSelectTech={setActiveTechIndex}
        onSelectJourney={setActiveJourneyIndex}
        onConnMilestoneRevealed={setConnRevealedCount}
        onSelectConnMilestone={setActiveConnMilestone}
      />
      <WorldHUD
        activeChamber={activeChamber}
        onSelectChamber={setActiveChamber}
        activeProjectIndex={activeProjectIndex}
        onSelectProject={setActiveProjectIndex}
        experimentMode={experimentMode}
        onSelectExperimentMode={setExperimentMode}
        experimentExploded={experimentExploded}
        onToggleExperimentExploded={() => setExperimentExploded((v) => !v)}
        activeTechIndex={activeTechIndex}
        onSelectTech={setActiveTechIndex}
        activeJourneyIndex={activeJourneyIndex}
        onSelectJourney={setActiveJourneyIndex}
        activeChannelIndex={activeChannelIndex}
        onSelectChannel={setActiveChannelIndex}
        connRevealedCount={connRevealedCount}
        activeConnMilestone={activeConnMilestone}
        onSelectConnMilestone={setActiveConnMilestone}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WorldExperience />} />
      <Route path="/project/:slug" element={<CaseStudyView />} />
      <Route path="*" element={<WorldExperience />} />
    </Routes>
  );
}
