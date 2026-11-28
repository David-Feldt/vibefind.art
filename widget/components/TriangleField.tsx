import React from 'react';
import Stage from './Stage';
import XYPad from './XYPad';

interface Props {
  onChange: (values: { structure: number; vibrancy: number }) => void;
  onNext: () => void;
}

// X: 0 = Muted (left) → 1 = Vibrant (right); Y: 0 = Abstract (top) → 1 = Structure (bottom).
const TriangleField: React.FC<Props> = ({ onChange, onNext }) => (
  <Stage
    title="What is the visual logic of this concept?"
    subtitle="Place a point where it feels right."
    action="Next Step"
    onNext={onNext}
  >
    <XYPad
      labels={{ top: 'Abstract', bottom: 'Structure', left: 'Muted', right: 'Vibrant' }}
      onChange={(x, y) => onChange({ structure: y, vibrancy: x })}
      surfaceClassName="bg-[#F5F5DC]"
      markerClassName="bg-[#F5F5DC]/80"
    />
  </Stage>
);

export default TriangleField;
