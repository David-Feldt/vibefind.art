import React, { useState } from 'react';
import type { Artwork } from '../../types';

interface Props {
  artworks: Artwork[];
  onOpenLink: (url: string) => void;
  onFullscreen?: () => void;
}

const paletteGradient = (palette: string[]) =>
  palette.length > 0
    ? `radial-gradient(circle at 20% 30%, ${palette[0]} 0%, transparent 70%),
       radial-gradient(circle at 80% 20%, ${palette[1] || palette[0]} 0%, transparent 60%),
       radial-gradient(circle at 50% 80%, ${palette[2] || palette[0]} 0%, transparent 70%),
       radial-gradient(circle at 10% 90%, ${palette[3] || palette[0]} 0%, transparent 50%),
       ${palette[palette.length - 1]}`
    : '#E8E8D8';

/** Image if we found one (and it loads), otherwise the palette as an atmospheric gradient. */
const VibeAtmosphere: React.FC<{ art: Artwork; onOpenLink: (url: string) => void }> = ({ art, onOpenLink }) => {
  // Try the primary image, then the Wikipedia fallback, then the palette gradient.
  const sources = [art.imageUrl, art.fallbackImageUrl].filter(Boolean) as string[];
  const [attempt, setAttempt] = useState(0);
  const gradient = paletteGradient(art.palette);
  const src = sources[attempt];

  return (
    <button
      type="button"
      onClick={() => onOpenLink(art.sourceUrl)}
      className="relative w-full h-full block group overflow-hidden bg-[#E8E8D8] cursor-pointer"
      title={`View original: ${art.title}`}
    >
      {src ? (
        <>
          <img src={src} alt={art.title} onError={() => setAttempt((a) => a + 1)} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 transition-opacity duration-700 opacity-0 group-hover:opacity-20" style={{ background: gradient }} />
        </>
      ) : (
        <div className="absolute inset-0 transition-transform duration-[3s] group-hover:scale-125 blur-3xl opacity-50 group-hover:opacity-70" style={{ background: gradient }} />
      )}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[#2C2C2C]/10 backdrop-blur-sm">
        <span className="text-[10px] tracking-[0.4em] uppercase text-[#2C2C2C] font-medium border border-[#2C2C2C]/30 px-5 py-2 rounded-full bg-[#F5F5DC]/80">
          {art.wikipediaUrl ? 'View on Wikipedia' : 'View Original'}
        </span>
      </div>
    </button>
  );
};

const ArtworkResult: React.FC<Props> = ({ artworks, onOpenLink, onFullscreen }) => (
  <div className="py-10 px-6 animate-fade-in">
    <div className="text-center mb-10">
      <h2 className="serif text-4xl sm:text-5xl font-light mb-3 tracking-tight text-[#2C2C2C]">Archetypal Resonances</h2>
      <p className="text-[#2C2C2C]/60 italic text-sm max-w-lg mx-auto leading-relaxed">
        Historical works that mirror your visual and emotional logic. Click an atmosphere to see the original.
      </p>
      {onFullscreen && (
        <button onClick={onFullscreen} className="mt-4 text-[9px] tracking-[0.3em] uppercase opacity-50 hover:opacity-100 transition-opacity">
          Expand gallery ⤢
        </button>
      )}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-14">
      {artworks.map((art, i) => (
        <div key={`${art.title}-${i}`} className="flex flex-col group opacity-0 animate-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
          <div className="aspect-[4/3] mb-5 relative border border-[#2C2C2C]/10 shadow-xl">
            <VibeAtmosphere art={art} onOpenLink={onOpenLink} />
          </div>
          <div className="space-y-3">
            <div className="space-y-1">
              <h3 className="serif text-2xl font-light leading-tight text-[#2C2C2C]/90">{art.title}</h3>
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#2C2C2C]/50">
                {art.artist} — {art.year}
                {!art.verified && <span className="ml-2 normal-case tracking-normal italic opacity-70">(unverified)</span>}
              </p>
            </div>
            {art.palette.length > 0 && (
              <div className="flex gap-1">
                {art.palette.map((c) => <span key={c} className="w-4 h-4 rounded-full border border-[#2C2C2C]/10" style={{ background: c }} />)}
              </div>
            )}
            <div className="h-px w-12 bg-[#2C2C2C]/20 group-hover:w-full transition-all duration-1000" />
            <p className="text-sm text-[#2C2C2C]/70 leading-relaxed font-light italic">"{art.matchReason}"</p>
            <p className="text-xs text-[#2C2C2C]/50 leading-relaxed font-light">{art.description}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ArtworkResult;
