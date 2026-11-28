import React from 'react';
import Stage from './Stage';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
}

const SubjectInput: React.FC<Props> = ({ value, onChange, onNext }) => (
  <Stage
    title="What's the overall concept?"
    subtitle="This can be a vibe, an idea, an aesthetic, a theme, anything"
    action="Continue"
    onNext={onNext}
    disabled={!value.trim()}
  >
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && value.trim() && onNext()}
      placeholder="A silent forest, neon light, solitude..."
      className="w-full max-w-md bg-transparent border-b border-[#2C2C2C]/20 pb-3 text-2xl font-light text-center text-[#2C2C2C] focus:outline-none focus:border-[#2C2C2C]/50 transition-all duration-700 placeholder:opacity-30"
    />
  </Stage>
);

export default SubjectInput;
