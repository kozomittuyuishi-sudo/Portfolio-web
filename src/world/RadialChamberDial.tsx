import { useState } from 'react';
import {
  Compass,
  Cpu,
  Fingerprint,
  GitBranch,
  Layers,
  Radio,
  X,
} from 'lucide-react';
import { CHAMBERS, type ChamberId } from './WorldCanvas';

interface ChamberMeta {
  title: string;
  Icon: typeof Compass;
}

const CHAMBER_META: Record<ChamberId, ChamberMeta> = {
  arrival: { title: 'Arrival', Icon: Compass },
  identity: { title: 'Identity', Icon: Fingerprint },
  laboratory: { title: 'Laboratory', Icon: Cpu },
  experiments: { title: 'Experiments', Icon: Layers },
  journey: { title: 'Journey', Icon: GitBranch },
  connection: { title: 'Connection', Icon: Radio },
};

// Six slots distributed along the left-facing arc (-65deg top-left to +65deg bottom-left)
const SLOT_ANGLES = [-65, -39, -13, 13, 39, 65];

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromLeft: number) {
  const rad = (angleDegFromLeft * Math.PI) / 180;
  return {
    x: cx - r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcWedge(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  centerDeg: number,
  halfSpanDeg: number
) {
  const a1 = centerDeg - halfSpanDeg;
  const a2 = centerDeg + halfSpanDeg;
  const p1 = polarToCartesian(cx, cy, outerR, a1);
  const p2 = polarToCartesian(cx, cy, outerR, a2);
  const p3 = polarToCartesian(cx, cy, innerR, a2);
  const p4 = polarToCartesian(cx, cy, innerR, a1);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function describeRoundedRingArc(
  cx: number,
  cy: number,
  r: number,
  startDegFromLeft: number,
  endDegFromLeft: number
) {
  const p1 = polarToCartesian(cx, cy, r, startDegFromLeft);
  const p2 = polarToCartesian(cx, cy, r, endDegFromLeft);
  const span = Math.abs(endDegFromLeft - startDegFromLeft);
  const largeArc = span > 180 ? 1 : 0;
  // sweepFlag = 0 traces counter-clockwise from top-right through 9 o'clock (left) to bottom-right
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

interface RadialChamberDialProps {
  activeChamber: ChamberId;
  onSelectChamber: (id: ChamberId) => void;
}

export function RadialChamberDial({
  activeChamber,
  onSelectChamber,
}: RadialChamberDialProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeIdx = Math.max(
    0,
    CHAMBERS.findIndex((c) => c.id === activeChamber)
  );
  const focusIdx = hoveredIdx ?? activeIdx;
  const focusAngle = SLOT_ANGLES[focusIdx] ?? 0;

  const cx = 100;
  const cy = 100;
  const knurlTicks = Array.from({ length: 72 }, (_, i) => (i / 72) * 360);

  // Connector line from active pill right edge to rotating selector wedge outer edge
  const wedgeEdge = polarToCartesian(cx, cy, 98, focusAngle);
  const pillTargetY = 17 + focusIdx * 34;

  const renderHulyDial = (variant: 'desktop' | 'mobile', onAfterSelect?: () => void) => {
    const knobGradId = `hulyKnob-${variant}`;
    const bevelGradId = `hulyBevel-${variant}`;
    const ribPatternId = `hulyRibs-${variant}`;
    const ringGradId = `hulyRing-${variant}`;
    const glowGradId = `hulyGlow-${variant}`;
    const wedgeGlassId = `hulyWedgeGlass-${variant}`;

    return (
      <div className="huly-dial-wrap" role="navigation" aria-label="3D Exhibition Chambers">
        {/* Fanned-out chamber pills hugging the left arc */}
        <div className="huly-pill-fan">
          {CHAMBERS.map((c, idx) => {
            const { Icon } = CHAMBER_META[c.id];
            const dist = Math.abs(idx - focusIdx);
            const isActive = idx === activeIdx;
            const isFocus = idx === focusIdx;
            // Curved arc hugging the dial's outer contour (center pills closer, outer pills stepped right)
            const curveOffsets = [16, 6, 0, 0, 6, 16];
            const arcOffset = curveOffsets[idx] ?? 0;
            const fadeOpacity = dist === 0 ? 1 : dist === 1 ? 0.78 : dist === 2 ? 0.54 : 0.38;

            return (
              <button
                key={c.id}
                type="button"
                aria-current={isActive ? 'step' : undefined}
                className={`huly-pill${isActive ? ' is-active' : ''}${isFocus ? ' is-focus' : ''}`}
                style={{
                  transform: `translateX(${arcOffset}px)`,
                  opacity: fadeOpacity,
                }}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  onSelectChamber(c.id);
                  onAfterSelect?.();
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <Icon size={12} strokeWidth={1.75} className="huly-pill-icon" />
                <span className="huly-pill-num">{c.index}</span>
                <span className="huly-pill-title">{CHAMBER_META[c.id].title}</span>
              </button>
            );
          })}
        </div>

        {/* Crisp stepped connector line from active pill to rotating glass wedge */}
        <svg className="huly-connector-svg" viewBox="0 0 46 204" aria-hidden="true">
          <path
            d={`M 2 ${pillTargetY} L 18 ${pillTargetY} L 28 ${wedgeEdge.y.toFixed(1)} L 46 ${wedgeEdge.y.toFixed(1)}`}
            className="huly-connector-path"
          />
          <circle cx="2" cy={pillTargetY} r="2.2" className="huly-connector-dot" />
        </svg>

        {/* Circular Huly-style Machined Knurled Dial */}
        <div className="huly-wheel-box">
          <svg viewBox="0 0 200 200" className="huly-wheel-svg">
            <defs>
              <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
                <stop offset="48%" stopColor="rgba(165, 42, 62, 0.72)" />
                <stop offset="76%" stopColor="rgba(133, 40, 59, 0.28)" />
                <stop offset="100%" stopColor="rgba(9, 10, 14, 0)" />
              </radialGradient>

              <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#262832" />
                <stop offset="55%" stopColor="#191B22" />
                <stop offset="100%" stopColor="#101217" />
              </linearGradient>

              <linearGradient id={bevelGradId} x1="18%" y1="12%" x2="85%" y2="88%">
                <stop offset="0%" stopColor="#FAF8F6" />
                <stop offset="48%" stopColor="#D8D5D2" />
                <stop offset="100%" stopColor="#8E9098" />
              </linearGradient>

              <radialGradient id={knobGradId} cx="36%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#EAE6E2" />
                <stop offset="100%" stopColor="#C4C1BE" />
              </radialGradient>

              <linearGradient id={wedgeGlassId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(229, 224, 220, 0.26)" />
                <stop offset="55%" stopColor="rgba(133, 40, 59, 0.34)" />
                <stop offset="100%" stopColor="rgba(23, 25, 31, 0.56)" />
              </linearGradient>

              <pattern
                id={ribPatternId}
                width="2.6"
                height="2.6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(24)"
              >
                <line x1="0" y1="0" x2="0" y2="2.6" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
              </pattern>
            </defs>

            {/* Warm Bordeaux rim aura illuminating behind the central knob */}
            <circle cx={cx} cy={cy} r={58} fill={`url(#${glowGradId})`} />

            {/* Open-horseshoe dark matte ring behind the 6 left-side chamber slots */}
            <path
              d={describeRoundedRingArc(cx, cy, 76, -115, 115)}
              fill="none"
              stroke={`url(#${ringGradId})`}
              strokeWidth={34}
              strokeLinecap="round"
            />
            <path
              d={describeRoundedRingArc(cx, cy, 93, -115, 115)}
              fill="none"
              stroke="rgba(229,224,220,0.09)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d={describeRoundedRingArc(cx, cy, 59, -115, 115)}
              fill="none"
              stroke="rgba(229,224,220,0.08)"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Six clickable chamber slots along the left arc */}
            {CHAMBERS.map((c, idx) => {
              const angle = SLOT_ANGLES[idx];
              const pos = polarToCartesian(cx, cy, 76, angle);
              const { Icon } = CHAMBER_META[c.id];
              const dist = Math.abs(idx - focusIdx);
              const slotOpacity = dist === 0 ? 1 : dist === 1 ? 0.72 : 0.36;

              return (
                <g
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Chamber ${c.index}: ${CHAMBER_META[c.id].title}`}
                  aria-current={idx === activeIdx ? 'step' : undefined}
                  className="huly-ring-slot"
                  style={{ opacity: slotOpacity }}
                  onClick={(e) => {
                    if (e.detail > 0) (e.currentTarget as unknown as HTMLElement).blur();
                    onSelectChamber(c.id);
                    onAfterSelect?.();
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectChamber(c.id);
                      onAfterSelect?.();
                    }
                  }}
                >
                  <path
                    d={describeArcWedge(cx, cy, 58, 94, angle, 12.5)}
                    fill="transparent"
                    className="huly-slot-hit"
                  />
                  <g transform={`translate(${(pos.x - 6.5).toFixed(1)}, ${(pos.y - 6.5).toFixed(1)})`}>
                    <Icon size={13} strokeWidth={1.8} />
                  </g>
                </g>
              );
            })}

            {/* Translucent frosted fluted-glass selector wedge */}
            <g
              className="huly-selector-wedge"
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                transform: `rotate(${-focusAngle}deg)`,
              }}
            >
              <path
                d={describeArcWedge(cx, cy, 55, 99, 0, 15.5)}
                fill={`url(#${wedgeGlassId})`}
                stroke="rgba(229, 224, 220, 0.52)"
                strokeWidth="1"
              />
              <path
                d={describeArcWedge(cx, cy, 55, 99, 0, 15.5)}
                fill={`url(#${ribPatternId})`}
              />
            </g>

            {/* Central Machined Knurled Pearl-Silver Knob */}
            <circle cx={cx} cy={cy} r={45} fill={`url(#${bevelGradId})`} className="huly-knob-bevel" />
            <g className="huly-knurl-group">
              {knurlTicks.map((deg, i) => (
                <line
                  key={deg}
                  x1={cx}
                  y1={cy - 44.5}
                  x2={cx}
                  y2={cy - 38.5}
                  stroke={i % 2 === 0 ? 'rgba(20, 22, 28, 0.42)' : 'rgba(255, 255, 255, 0.55)'}
                  strokeWidth="0.95"
                  transform={`rotate(${deg} ${cx} ${cy})`}
                />
              ))}
            </g>
            <circle
              cx={cx}
              cy={cy}
              r={38.5}
              fill={`url(#${knobGradId})`}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="1"
            />
            <circle
              cx={cx}
              cy={cy}
              r={32.5}
              fill="none"
              stroke="rgba(23, 25, 31, 0.16)"
              strokeWidth="0.9"
            />

            {/* Clean centered B identity mark */}
            <text x={cx} y={cy + 5} textAnchor="middle" className="huly-knob-glyph">
              B
            </text>
          </svg>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside className="radial-nav-desktop" aria-label="Chamber navigation dial">
        {renderHulyDial('desktop')}
      </aside>

      <div className="radial-nav-mobile">
        <button
          type="button"
          className="radial-mobile-trigger"
          aria-expanded={mobileOpen}
          aria-label="Open radial chamber navigation"
          onClick={() => setMobileOpen(true)}
        >
          <span className="radial-mobile-glyph">B</span>
          <span>
            <b>{CHAMBERS[activeIdx]?.index}</b> · {CHAMBER_META[activeChamber].title.toUpperCase()}
          </span>
        </button>

        {mobileOpen && (
          <div
            className="radial-mobile-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Radial chamber navigation"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileOpen(false);
            }}
          >
            <div className="radial-mobile-sheet">
              <button
                type="button"
                className="radial-mobile-close"
                aria-label="Close chamber dial"
                onClick={() => setMobileOpen(false)}
              >
                <X size={15} />
              </button>
              {renderHulyDial('mobile', () => setMobileOpen(false))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
