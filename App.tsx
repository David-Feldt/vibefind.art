import React, { useState } from 'react';
import { VibeState, Artwork } from './types';
import SubjectInput from './components/SubjectInput';
import TriangleField from './components/TriangleField';
import MeaningSlider from './components/MeaningSlider';
import EmotionPlane from './components/EmotionPlane';
import ArtworkResult from './components/ArtworkResult';
import { findHistoricalArtworks } from './services/geminiService';

const App: React.FC = () => {
  const [stage, setStage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [vibe, setVibe] = useState<VibeState>({
    subject: '',
    visualLogic: { colorWeight: 0.33, structureWeight: 0.33, abstractionWeight: 0.33 },
    meaningShape: 0.5,
    emotionalTone: { intensity: 0.5, harmony: 0.5 }
  });
  const [results, setResults] = useState<Artwork[]>([]);

  const handleNext = async () => {
    if (stage < 3) {
      setStage(stage + 1);
    } else {
      setLoading(true);
      try {
        const found = await findHistoricalArtworks(vibe);
        setResults(found);
        setStage(4);
      } catch (e) {
        console.error("Failed to find artworks:", e);
        // You could add a user-facing error state here
      } finally {
        setLoading(false);
      }
    }
  };

  const reset = () => {
    setStage(0);
    setResults([]);
    setVibe({
      subject: '',
      visualLogic: { colorWeight: 0.33, structureWeight: 0.33, abstractionWeight: 0.33 },
      meaningShape: 0.5,
      emotionalTone: { intensity: 0.5, harmony: 0.5 }
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F5DC] text-[#2C2C2C] selection:bg-[#2C2C2C] selection:text-[#F5F5DC]">
      <div className="fixed inset-0 pointer-events-none opacity-15">
        <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-blue-200/30 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[60%] h-[60%] bg-rose-200/30 blur-[150px] rounded-full" />
      </div>

      <nav className="relative z-10 p-8 flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.5em] uppercase opacity-60 text-[#2C2C2C]">Art Vibe Finder</span>
          {stage < 4 && <span className="text-[8px] tracking-[0.2em] opacity-40 mt-1 italic text-[#2C2C2C]">Stage {stage + 1} of 4</span>}
        </div>
        {stage > 0 && stage < 4 && !loading && (
          <button onClick={() => setStage(stage - 1)} className="text-[10px] tracking-[0.3em] uppercase opacity-50 hover:opacity-100 transition-opacity text-[#2C2C2C]">Back</button>
        )}
      </nav>

      <main className="relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in">
            <div className="w-48 h-px bg-[#2C2C2C]/20 relative overflow-hidden mb-8">
              <div className="absolute inset-0 bg-[#2C2C2C] animate-[loading_2s_infinite]" />
            </div>
            <p className="text-[10px] tracking-[0.5em] uppercase opacity-40 italic">Searching Art History Archives...</p>
            <style>{`@keyframes loading { 0% { left: -100%; } 100% { left: 100%; } }`}</style>
          </div>
        ) : (
          <>
            {stage === 0 && <SubjectInput value={vibe.subject} onChange={(s) => setVibe({...vibe, subject: s})} onNext={handleNext} />}
            {stage === 1 && <TriangleField onChange={(w) => setVibe({...vibe, visualLogic: w})} onNext={handleNext} />}
            {stage === 2 && <MeaningSlider value={vibe.meaningShape} onChange={(m) => setVibe({...vibe, meaningShape: m})} onNext={handleNext} />}
            {stage === 3 && <EmotionPlane onChange={(t) => setVibe({...vibe, emotionalTone: t})} onNext={handleNext} />}
            {stage === 4 && <ArtworkResult artworks={results} onReset={reset} />}
          </>
        )}
      </main>

      {stage < 4 && (
        <footer className="fixed bottom-8 w-full text-center pointer-events-none">
          <p className="text-[8px] tracking-[0.8em] uppercase opacity-20 text-[#2C2C2C]">Search by feeling • Discover by touch</p>
        </footer>
      )}
    </div>
  );
};

export default App;