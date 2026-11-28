import React from 'react';
import Stage from './Stage';

interface Props {
  value: number;
  onChange: (v: number) => void;
  onNext: () => void;
}

const MeaningSlider: React.FC<Props> = ({ value, onChange, onNext }) => (
  <Stage
    title="Is this about an action, or a state?"
    subtitle="Occurrence versus existence."
    action="I feel it"
    onNext={onNext}
  >
    <div className="w-full max-w-md px-4">
      <div className="flex justify-between mb-4 text-[9px] tracking-[0.3em] uppercase opacity-50 text-[#2C2C2C]">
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
  </Stage>
);

export default MeaningSlider;
