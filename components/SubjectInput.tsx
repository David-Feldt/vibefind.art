import React from 'react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
}

const SubjectInput: React.FC<Props> = ({ value, onChange, onNext }) => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in px-6">
    <h2 className="serif text-5xl md:text-6xl font-light mb-4 text-white/90">What’s the overall idea?</h2>
    <p className="text-white/30 mb-16 italic font-light">Not what it means. Not what it represents. Just what appears.</p>
    
    <div className="w-full max-w-xl">
      <input
        type="text"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && value.trim() && onNext()}
        placeholder="A silent forest, neon light, solitude..."
        className="w-full bg-transparent border-b border-white/10 pb-4 text-3xl font-light text-center focus:outline-none focus:border-white/40 transition-all duration-700 placeholder:opacity-20"
      />
    </div>
    
    <button
      onClick={onNext}
      disabled={!value.trim()}
      className={`mt-20 px-12 py-3 rounded-full border border-white/10 text-[10px] tracking-[0.4em] uppercase transition-all duration-1000 ${value.trim() ? 'opacity-100 translate-y-0 hover:bg-white hover:text-black' : 'opacity-0 translate-y-4'}`}
    >
      Continue
    </button>
  </div>
);

export default SubjectInput;
