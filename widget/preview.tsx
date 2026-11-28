// Dev-only preview of the widget views with sample data (no MCP host needed).
import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './widget.css';
import SubjectInput from './components/SubjectInput';
import TriangleField from './components/TriangleField';
import MeaningSlider from './components/MeaningSlider';
import EmotionPlane from './components/EmotionPlane';
import ArtworkResult from './components/ArtworkResult';
import type { Artwork } from '../types';

const wiki = (f: string) => `https://thumb.wikimedia.org/wikipedia/commons/thumb/${f}`;
const sample: Artwork[] = [
  { title: 'Impression, Sunrise', artist: 'Claude Monet', year: '1872', verified: true,
    description: 'The painting that gave Impressionism its name: Le Havre harbor dissolving in morning haze.',
    matchReason: 'Muted blues pierced by a single vibrant orange sun — calm, atmospheric, more a state than an event.',
    palette: ['#8fa3b0', '#5d7480', '#e07b39', '#b8c4c8'],
    imageUrl: wiki('5/59/Monet_-_Impression%2C_Sunrise.jpg/330px-Monet_-_Impression%2C_Sunrise.jpg'),
    sourceUrl: 'https://en.wikipedia.org/wiki/Impression,_Sunrise', wikipediaUrl: 'https://en.wikipedia.org/wiki/Impression,_Sunrise' },
  { title: 'A Made-Up Harbor', artist: 'Nobody Real', year: '1900', verified: false,
    description: 'Shows the palette-gradient fallback when no image is found.',
    matchReason: 'Fallback rendering check.', palette: ['#2b3f55', '#6d8299', '#c9d3dc', '#1a2533'],
    sourceUrl: 'https://www.google.com/search?tbm=isch&q=harbor' },
];

const Preview = () => {
  const [view, setView] = useState(new URLSearchParams(location.search).get('view') || 'results');
  const [subject, setSubject] = useState('');
  const [m, setM] = useState(0.5);
  const noop = () => {};
  return (
    <>
      <div style={{ marginBottom: 12, fontFamily: 'monospace' }}>
        {['0', '1', '2', '3', 'results'].map((v) => <button key={v} onClick={() => setView(v)} style={{ marginRight: 8 }}>{v}</button>)}
      </div>
      <div className="bg-[#F5F5DC] rounded-2xl overflow-hidden">
        {view === '0' && <SubjectInput value={subject} onChange={setSubject} onNext={noop} />}
        {view === '1' && <TriangleField onChange={noop} onNext={noop} />}
        {view === '2' && <MeaningSlider value={m} onChange={setM} onNext={noop} />}
        {view === '3' && <EmotionPlane onChange={noop} onNext={noop} />}
        {view === 'results' && <ArtworkResult artworks={sample} onOpenLink={(u) => window.open(u)} onFullscreen={noop} />}
      </div>
    </>
  );
};
ReactDOM.createRoot(document.getElementById('root')!).render(<Preview />);
