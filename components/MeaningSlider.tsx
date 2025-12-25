import React from 'react';

interface Props {
  value: number;
  onChange: (v: number) => void;
  onNext: () => void;
}

const MeaningSlider: React.FC<Props> = ({ value, onChange, onNext }) => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in px-6 w-full max-w-3xl mx-auto">
    <h2 className="serif text-5xl md:text-6xl font-light mb-4 text-[#2C2C2C]/90">Is this about an action, or a state?</h2>
    <p className="text-[#2C2C2C]/50 mb-20 italic font-light">Occurrence versus existence.</p>

    <div className="w-full px-12">
      <div className="flex justify-between mb-4 text-[10px] tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C]">
        <span>Something Happening</span>
        <span>Something Being</span>
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>

    <button
      onClick={onNext}
      className="mt-20 px-12 py-3 rounded-full border border-[#2C2C2C]/20 text-[10px] tracking-[0.4em] uppercase hover:bg-[#2C2C2C] hover:text-[#F5F5DC] transition-all duration-700"
    >
      I feel it
    </button>
  </div>
);

export default MeaningSlider;
