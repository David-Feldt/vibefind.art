import React, { useState, useRef } from 'react';

interface Props {
  onChange: (weights: { colorWeight: number; structureWeight: number; abstractionWeight: number }) => void;
  onNext: () => void;
}

const TriangleField: React.FC<Props> = ({ onChange, onNext }) => {
  const [pos, setPos] = useState({ x: 50, y: 55 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = ((cx - rect.left) / rect.width) * 100;
    const y = ((cy - rect.top) / rect.height) * 100;
    
    setPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });

    // Approximate Barycentric logic for weights
    const wA = (100 - y) / 100; // Color (top)
    const wB = (x / 100) * (y / 100); // Concept (right)
    const wC = ((100 - x) / 100) * (y / 100); // Structure (left)
    const total = wA + wB + wC;
    
    onChange({
      colorWeight: wA / total,
      abstractionWeight: wB / total,
      structureWeight: wC / total
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in px-6">
      <h2 className="serif text-5xl md:text-6xl font-light mb-4 text-[#2C2C2C]/90">What does my eye notice first?</h2>
      <p className="text-[#2C2C2C]/50 mb-16 italic font-light">Most answers live somewhere in between.</p>

      <div 
        ref={containerRef}
        className="relative w-80 h-80 md:w-96 md:h-96 cursor-crosshair touch-none"
        onMouseDown={(e) => {
          handleMove(e);
          const onMove = (me: MouseEvent) => handleMove(me as any);
          const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
        onTouchStart={handleMove}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <polygon points="50,5 5,95 95,95" className="fill-[#2C2C2C]/10 stroke-[#2C2C2C]/20 stroke-[0.5]" />
          <circle cx={pos.x} cy={pos.y} r="2" className="fill-[#2C2C2C] shadow-[0_0_10px_rgba(44,44,44,0.5)]" />
        </svg>
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C]">Color & Atmosphere</span>
        <span className="absolute -bottom-8 left-0 text-[10px] tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C]">Structure</span>
        <span className="absolute -bottom-8 right-0 text-[10px] tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C]">Abstraction</span>
      </div>

      <button
        onClick={onNext}
        className="mt-20 px-12 py-3 rounded-full border border-[#2C2C2C]/20 text-[10px] tracking-[0.4em] uppercase hover:bg-[#2C2C2C] hover:text-[#F5F5DC] transition-all duration-700"
      >
        Next Step
      </button>
    </div>
  );
};

export default TriangleField;
