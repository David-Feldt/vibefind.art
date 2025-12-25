import React, { useState, useRef } from 'react';

interface Props {
  onChange: (tone: { intensity: number; harmony: number }) => void;
  onNext: () => void;
}

const EmotionPlane: React.FC<Props> = ({ onChange, onNext }) => {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((cy - rect.top) / rect.height) * 100));
    
    setPos({ x, y });
    onChange({ intensity: 1 - (y / 100), harmony: x / 100 });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in px-6">
      <h2 className="serif text-5xl md:text-6xl font-light mb-4 text-[#2C2C2C]/90">What mood am I tuning toward?</h2>
      <p className="text-[#2C2C2C]/50 mb-16 italic font-light">Place a point where it feels right.</p>

      <div className="relative">
        <div 
          ref={containerRef}
          className="w-80 h-80 md:w-96 md:h-96 bg-gradient-to-br from-indigo-200/30 via-[#F5F5DC] to-rose-200/30 border border-[#2C2C2C]/20 cursor-crosshair touch-none relative"
          onMouseDown={(e) => {
            handleMove(e);
            const move = (me: MouseEvent) => handleMove(me as any);
            const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', up);
          }}
          onTouchStart={handleMove}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(44,44,44,0.05)_0%,transparent_100%)]" />
          <div 
            className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full border border-[#2C2C2C] shadow-[0_0_15px_rgba(44,44,44,0.4)] transition-all duration-75 bg-[#2C2C2C]/20"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          />
        </div>
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[8px] tracking-[0.4em] uppercase opacity-50 text-[#2C2C2C]">Intense</span>
        <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[8px] tracking-[0.4em] uppercase opacity-50 text-[#2C2C2C]">Calm</span>
        <span className="absolute top-1/2 -left-16 -translate-y-1/2 -rotate-90 text-[8px] tracking-[0.4em] uppercase opacity-50 text-[#2C2C2C]">Harmonious</span>
        <span className="absolute top-1/2 -right-16 -translate-y-1/2 rotate-90 text-[8px] tracking-[0.4em] uppercase opacity-50 text-[#2C2C2C]">Unsettling</span>
      </div>

      <button
        onClick={onNext}
        className="mt-20 px-16 py-3 rounded-full border border-[#2C2C2C]/20 text-[10px] tracking-[0.4em] uppercase hover:bg-[#2C2C2C] hover:text-[#F5F5DC] transition-all duration-700"
      >
        Find the Vibe
      </button>
    </div>
  );
};

export default EmotionPlane;
