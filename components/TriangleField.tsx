import React, { useState, useRef } from 'react';

interface Props {
  onChange: (values: { structure: number; vibrancy: number }) => void;
  onNext: () => void;
}

const TriangleField: React.FC<Props> = ({ onChange, onNext }) => {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = ((cx - rect.left) / rect.width) * 100;
    const y = ((cy - rect.top) / rect.height) * 100;
    
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    
    setPos({ x: clampedX, y: clampedY });

    // X-axis: 0 = Abstract (left), 100 = Structure (right)
    // Y-axis: 0 = Muted (top), 100 = Vibrant (bottom)
    onChange({
      structure: clampedX / 100, // 0 to 1, where 0 = Abstract, 1 = Structure
      vibrancy: clampedY / 100    // 0 to 1, where 0 = Muted, 1 = Vibrant
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in px-4 sm:px-6">
      <h2 className="serif text-4xl sm:text-5xl md:text-6xl font-light mb-4 text-[#2C2C2C]/90 text-center">What is the visual logic of this concept?</h2>
      <p className="text-[#2C2C2C]/50 mb-8 sm:mb-16 italic font-light text-center">Place a point where it feels right.</p>

      <div className="relative w-full max-w-md mx-auto">
        {/* Top label */}
        <div className="flex justify-center items-center mb-2">
          <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C] whitespace-nowrap">Abstract</span>
        </div>
        
        {/* Plot container with side labels */}
        <div className="relative flex items-center justify-center gap-2 sm:gap-4">
          {/* Left label */}
          <div className="flex items-center justify-center flex-shrink-0" style={{ width: '3rem', minWidth: '3rem' }}>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C] whitespace-nowrap -rotate-90 origin-center">Muted</span>
          </div>
          
          {/* Plot */}
          <div className="relative flex-1 aspect-square max-w-[20rem]">
            <div 
              ref={containerRef}
              className="relative w-full h-full border border-[#2C2C2C]/20 cursor-crosshair touch-none bg-[#F5F5DC]"
              onMouseDown={(e) => {
                handleMove(e);
                const onMove = (me: MouseEvent) => handleMove(me as any);
                const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
              onTouchStart={handleMove}
            >
              {/* Grid lines */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
                {/* Vertical center line */}
                <line x1="50" y1="0" x2="50" y2="100" className="stroke-[#2C2C2C]/10 stroke-[0.5]" />
                {/* Horizontal center line */}
                <line x1="0" y1="50" x2="100" y2="50" className="stroke-[#2C2C2C]/10 stroke-[0.5]" />
              </svg>
              
              {/* Point indicator */}
              <div 
                className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-[#2C2C2C] shadow-[0_0_15px_rgba(44,44,44,0.4)] transition-all duration-75 bg-[#F5F5DC]/80"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              />
            </div>
          </div>
          
          {/* Right label */}
          <div className="flex items-center justify-center flex-shrink-0" style={{ width: '3rem', minWidth: '3rem' }}>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C] whitespace-nowrap rotate-90 origin-center">Vibrant</span>
          </div>
        </div>
        
        {/* Bottom label */}
        <div className="flex justify-center items-center mt-2">
          <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C] whitespace-nowrap">Structure</span>
        </div>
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
