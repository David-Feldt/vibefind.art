import React, { useRef, useState } from 'react';

interface Props {
  labels: { top: string; bottom: string; left: string; right: string };
  /** x, y in 0..1 (x: left→right, y: top→bottom) */
  onChange: (x: number, y: number) => void;
  surfaceClassName?: string;
  markerClassName?: string;
}

const Label: React.FC<{ children: string; className?: string }> = ({ children, className = '' }) => (
  <span className={`text-[9px] tracking-[0.25em] uppercase opacity-50 text-[#2C2C2C] whitespace-nowrap ${className}`}>
    {children}
  </span>
);

/** A square pad the user drags a point around on. Shared by TriangleField and EmotionPlane. */
const XYPad: React.FC<Props> = ({ labels, onChange, surfaceClassName = '', markerClassName = '' }) => {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLDivElement>(null);

  const moveTo = (clientX: number, clientY: number) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100));
    setPos({ x, y });
    onChange(x / 100, y / 100);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX, e.clientY);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e.clientX, e.clientY);
  };

  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="flex justify-center mb-2"><Label>{labels.top}</Label></div>
      <div className="flex items-center gap-2">
        <div className="w-6 flex justify-center"><Label className="-rotate-90">{labels.left}</Label></div>
        <div
          ref={ref}
          className={`relative flex-1 aspect-square border border-[#2C2C2C]/20 cursor-crosshair touch-none select-none ${surfaceClassName}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
            <line x1="50" y1="0" x2="50" y2="100" stroke="#2C2C2C" strokeOpacity="0.1" strokeWidth="0.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#2C2C2C" strokeOpacity="0.1" strokeWidth="0.5" />
          </svg>
          <div
            className={`absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-[#2C2C2C] shadow-[0_0_15px_rgba(44,44,44,0.4)] pointer-events-none ${markerClassName}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          />
        </div>
        <div className="w-6 flex justify-center"><Label className="rotate-90">{labels.right}</Label></div>
      </div>
      <div className="flex justify-center mt-2"><Label>{labels.bottom}</Label></div>
    </div>
  );
};

export default XYPad;
