import React from 'react';

interface Props {
  title: string;
  subtitle: string;
  action: string;
  onNext: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

/** Shared layout for the four picker stages, sized for a chat iframe (no vh units). */
const Stage: React.FC<Props> = ({ title, subtitle, action, onNext, disabled, children }) => (
  <div className="flex flex-col items-center px-4 py-8 animate-fade-in">
    <h2 className="serif text-3xl sm:text-4xl font-light mb-2 text-[#2C2C2C]/90 text-center">{title}</h2>
    <p className="text-sm text-[#2C2C2C]/50 mb-8 italic font-light text-center">{subtitle}</p>
    {children}
    <button
      onClick={onNext}
      disabled={disabled}
      className={`mt-10 px-10 py-3 rounded-full border border-[#2C2C2C]/20 text-[10px] tracking-[0.4em] uppercase transition-all duration-700 ${
        disabled ? 'opacity-0 pointer-events-none' : 'hover:bg-[#2C2C2C] hover:text-[#F5F5DC]'
      }`}
    >
      {action}
    </button>
  </div>
);

export default Stage;
