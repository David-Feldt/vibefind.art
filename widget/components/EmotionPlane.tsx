import React from 'react';
import Stage from './Stage';
import XYPad from './XYPad';

interface Props {
  onChange: (tone: { intensity: number; harmony: number }) => void;
  onNext: () => void;
}

// X: 0 = Harmonious (left) → 1 = Unsettling (right); Y: 0 = Intense (top) → 1 = Calm (bottom).
const EmotionPlane: React.FC<Props> = ({ onChange, onNext }) => (
  <Stage
    title="What mood am I tuning toward?"
    subtitle="Place a point where it feels right."
    action="Find the Vibe"
    onNext={onNext}
  >
    <XYPad
      labels={{ top: 'Intense', bottom: 'Calm', left: 'Harmonious', right: 'Unsettling' }}
      onChange={(x, y) => onChange({ intensity: 1 - y, harmony: x })}
      surfaceClassName="bg-gradient-to-br from-indigo-200/30 via-[#F5F5DC] to-rose-200/30"
      markerClassName="bg-[#2C2C2C]/20"
    />
  </Stage>
);

export default EmotionPlane;
