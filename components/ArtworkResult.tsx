import React from 'react';
import { Artwork } from '../types';

interface Props {
  artworks: Artwork[];
  onReset: () => void;
}

const VibeAtmosphere: React.FC<{
  palette: string[];
  alt: string;
  href: string;
  imageUrl?: string;
  isWikipedia?: boolean;
}> = ({ palette, alt, href, imageUrl, isWikipedia }) => {
  // Construct a complex radial gradient from the palette
  const gradient = palette.length > 0 
    ? `radial-gradient(circle at 20% 30%, ${palette[0]} 0%, transparent 70%),
       radial-gradient(circle at 80% 20%, ${palette[1] || palette[0]} 0%, transparent 60%),
       radial-gradient(circle at 50% 80%, ${palette[2] || palette[0]} 0%, transparent 70%),
       radial-gradient(circle at 10% 90%, ${palette[3] || palette[0]} 0%, transparent 50%),
       ${palette[palette.length - 1]}`
    : '#E8E8D8';

  return (
    <a 
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative w-full h-full block group overflow-hidden bg-[#E8E8D8] cursor-pointer"
      title={`Click to view original: ${alt}`}
    >
      {/* Real artwork image if available - show prominently without heavy blur */}
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt={alt}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Subtle gradient overlay for real images */}
          <div
            className="absolute inset-0 transition-opacity duration-700 opacity-0 group-hover:opacity-20"
            style={{ background: gradient }}
          />
        </>
      ) : (
        /* Gradient overlay only when no image */
        <div
          className="absolute inset-0 transition-transform duration-[3s] group-hover:scale-125 blur-3xl opacity-50 group-hover:opacity-70"
          style={{ background: gradient }}
        />
      )}

      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[#2C2C2C]/10 backdrop-blur-sm">
        <div className="text-[10px] tracking-[0.5em] uppercase text-[#2C2C2C] font-medium border border-[#2C2C2C]/30 px-6 py-2 rounded-full bg-[#F5F5DC]/80">
          {isWikipedia ? 'View on Wikipedia' : 'View Original'}
        </div>
      </div>
      
      {/* Texture overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]" />
    </a>
  );
};

const ArtworkResult: React.FC<Props> = ({ artworks, onReset }) => (
  <div className="min-h-screen py-24 px-8 max-w-7xl mx-auto animate-fade-in">
    <div className="text-center mb-32">
      <h2 className="serif text-7xl font-light mb-6 tracking-tight text-[#2C2C2C]">Archetypal Resonances</h2>
      <p className="text-[#2C2C2C]/60 italic text-lg max-w-2xl mx-auto leading-relaxed">
        The system has identified these historical works that mirror your chosen visual and emotional logic. 
        Click an atmosphere to see the original masterpiece.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-40">
      {artworks.map((art, i) => (
        <div key={i} className="flex flex-col group opacity-0 animate-fade-in" style={{ animationDelay: `${i * 0.2}s` }}>
          <div className="aspect-[4/3] mb-10 relative border border-[#2C2C2C]/10 shadow-2xl">
            <VibeAtmosphere
              palette={art.palette}
              alt={art.title}
              href={art.wikipediaUrl || art.sourceUrl}
              imageUrl={art.imageUrl || art.wikipediaImageUrl}
              isWikipedia={!!art.wikipediaUrl}
            />
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <h3 className="serif text-4xl font-light leading-none group-hover:text-[#2C2C2C] transition-colors text-[#2C2C2C]/90">{art.title}</h3>
                <p className="text-[11px] tracking-[0.4em] uppercase text-[#2C2C2C]/50">{art.artist} — {art.year}</p>
              </div>
            </div>

            <div className="h-px w-12 bg-[#2C2C2C]/20 group-hover:w-full transition-all duration-1000" />
            
            <p className="text-sm text-[#2C2C2C]/70 leading-relaxed font-light italic">
              "{art.matchReason}"
            </p>
            
            <p className="text-xs text-[#2C2C2C]/50 leading-relaxed font-light line-clamp-3 group-hover:line-clamp-none transition-all duration-500">
              {art.description}
            </p>
          </div>
        </div>
      ))}
    </div>

    <div className="mt-56 text-center pb-24">
      <button
        onClick={onReset}
        className="px-20 py-5 rounded-full border border-[#2C2C2C]/20 text-[#2C2C2C] text-[10px] tracking-[0.5em] uppercase hover:bg-[#2C2C2C] hover:text-[#F5F5DC] transition-all duration-1000 group relative overflow-hidden"
      >
        <span className="relative z-10">Begin New Journey</span>
      </button>
    </div>
  </div>
);

export default ArtworkResult;
