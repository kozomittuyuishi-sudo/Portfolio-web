import { X } from 'lucide-react';
import { CHAMBERS, type ChamberId } from '../world/WorldCanvas';

interface RadialDialProps {
  open: boolean;
  activeChamber: ChamberId;
  onSelect: (id: ChamberId) => void;
  onClose: () => void;
}

const CHAMBER_SUMMARIES: Record<ChamberId, string> = {
  arrival: '3D architectural entrance & sculptural presence.',
  identity: 'A builder’s mindset & holographic mechanical core.',
  laboratory: 'Living neural-network of verified engineering tools.',
  experiments: '8 interactive 3D project exhibits & case studies.',
  journey: 'Spatial engineering timeline & leadership milestones.',
  connection: 'Transmission gateway & direct communication channels.',
};

export function RadialDial({ open, activeChamber, onSelect, onClose }: RadialDialProps) {
  if (!open) return null;

  const activeIdx = CHAMBERS.findIndex((c) => c.id === activeChamber);
  const activeMeta = CHAMBERS[activeIdx] || CHAMBERS[0];

  const cx = 170;
  const cy = 170;
  const innerR = 66;
  const outerR = 148;

  const polarToCartesian = (r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeSegment = (startAngle: number, endAngle: number) => {
    const p1 = polarToCartesian(outerR, startAngle);
    const p2 = polarToCartesian(outerR, endAngle);
    const p3 = polarToCartesian(innerR, endAngle);
    const p4 = polarToCartesian(innerR, startAngle);
    return `M ${p1.x} ${p1.y} A ${outerR} ${outerR} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${innerR} ${innerR} 0 0 0 ${p4.x} ${p4.y} Z`;
  };

  return (
    <div
      className="radial-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Radial chamber navigation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="radial-container">
        <button
          type="button"
          className="radial-close"
          onClick={onClose}
          aria-label="Close radial navigation"
        >
          <X size={16} />
        </button>

        <div className="radial-wheel-wrap">
          <svg viewBox="0 0 340 340" className="radial-svg" aria-hidden="false">
            <circle cx={cx} cy={cy} r={158} className="radial-outer-ring" />
            {CHAMBERS.map((chamber, idx) => {
              const start = idx * 60 + 2;
              const end = (idx + 1) * 60 - 2;
              const mid = idx * 60 + 30;
              const labelPos = polarToCartesian((innerR + outerR) / 2, mid);
              const isActive = chamber.id === activeChamber;
              return (
                <g
                  key={chamber.id}
                  className={isActive ? 'radial-seg is-active' : 'radial-seg'}
                  onClick={() => {
                    onSelect(chamber.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${chamber.index} ${chamber.label}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(chamber.id);
                      onClose();
                    }
                  }}
                >
                  <path d={describeSegment(start, end)} />
                  <text
                    x={labelPos.x}
                    y={labelPos.y - 5}
                    textAnchor="middle"
                    className="radial-seg-num"
                  >
                    {chamber.index}
                  </text>
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 9}
                    textAnchor="middle"
                    className="radial-seg-label"
                  >
                    {chamber.label.slice(0, 5)}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="radial-hub">
            <span>{activeMeta.index} / 06</span>
            <strong>{activeMeta.label}</strong>
          </div>
        </div>

        <div className="radial-context">
          <span className="hud-eyebrow">CHAMBER {activeMeta.index}</span>
          <h3>{activeMeta.label}</h3>
          <p>{CHAMBER_SUMMARIES[activeMeta.id]}</p>
        </div>
      </div>
    </div>
  );
}
