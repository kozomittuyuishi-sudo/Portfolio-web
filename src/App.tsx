import { useCallback, useEffect, useRef, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { CHAMBERS, WorldCanvas, type ChamberId } from './world/WorldCanvas';
import { WorldHUD } from './world/WorldHUD';
import { CaseStudyView } from './world/CaseStudyView';

function WorldExperience() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeChamber, setActiveChamber] = useState<ChamberId>('arrival');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [activeTechIndex, setActiveTechIndex] = useState(0);
  const [materialRevealed, setMaterialRevealed] = useState(true);

  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const stepChamber = useCallback((dir: 1 | -1) => {
    setActiveChamber((prev) => {
      const idx = CHAMBERS.findIndex((c) => c.id === prev);
      const nextIdx = Math.min(CHAMBERS.length - 1, Math.max(0, idx + dir));
      return CHAMBERS[nextIdx].id;
    });
  }, []);

  // Scroll Wheel Choreography
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.chamber-panel')) {
        const panel = target.closest('.chamber-panel') as HTMLElement;
        const canScroll = panel.scrollHeight > panel.clientHeight + 2;
        if (canScroll) {
          const atTop = panel.scrollTop <= 1 && e.deltaY < 0;
          const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1 && e.deltaY > 0;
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

  // Touch Swipe Choreography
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

  // Keyboard Accessibility (ArrowUp/Down, 1-6)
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
        activeTechIndex={activeTechIndex}
        materialRevealed={materialRevealed}
        reducedMotion={reducedMotion}
        onSelectProject={(idx) => setActiveProjectIndex(idx)}
        onSelectTech={(idx) => setActiveTechIndex(idx)}
        onRevealMaterial={() => setMaterialRevealed((v) => !v)}
      />
      <WorldHUD
        activeChamber={activeChamber}
        onSelectChamber={(id) => setActiveChamber(id)}
        activeProjectIndex={activeProjectIndex}
        onSelectProject={(idx) => setActiveProjectIndex(idx)}
        activeTechIndex={activeTechIndex}
        onSelectTech={(idx) => setActiveTechIndex(idx)}
        materialRevealed={materialRevealed}
        onToggleMaterial={() => setMaterialRevealed((v) => !v)}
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
