import React, { useCallback, useState } from 'react';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { Artwork, VibeState } from '../types';
import { describeVibe } from '../shared/vibe';
import SubjectInput from './components/SubjectInput';
import TriangleField from './components/TriangleField';
import MeaningSlider from './components/MeaningSlider';
import EmotionPlane from './components/EmotionPlane';
import ArtworkResult from './components/ArtworkResult';

/**
 * One widget, two views, chosen by which tool rendered it:
 *   open_vibe_finder -> structuredContent.view === 'picker'  -> 4-stage picker
 *   show_artworks    -> structuredContent.view === 'results' -> gallery
 * Each tool call gets its own widget instance in the chat.
 */
type View =
  | { kind: 'loading' }
  | { kind: 'picker' }
  | { kind: 'sent' }
  | { kind: 'results'; artworks: Artwork[] }
  | { kind: 'error'; message: string };

const initialVibe: VibeState = {
  subject: '',
  visualLogic: { structure: 0.5, vibrancy: 0.5 },
  meaningShape: 0.5,
  emotionalTone: { intensity: 0.5, harmony: 0.5 },
};

const WidgetApp: React.FC = () => {
  const [view, setView] = useState<View>({ kind: 'loading' });
  const [stage, setStage] = useState(0);
  const [vibe, setVibe] = useState<VibeState>(initialVibe);

  // Handlers must be registered before connect(), which onAppCreated guarantees.
  const onAppCreated = useCallback((app: App) => {
    app.addEventListener('toolinput', ({ arguments: args }) => {
      // Show the right view immediately (results enrichment can take a few seconds).
      if (args && 'artworks' in args) return;
      setView({ kind: 'picker' });
      const subject = typeof args?.subject === 'string' ? args.subject : '';
      if (subject) setVibe((v) => (v.subject ? v : { ...v, subject }));
    });
    app.addEventListener('toolresult', (result) => {
      const data = result.structuredContent as { view?: string; artworks?: Artwork[]; subject?: string } | undefined;
      if (result.isError) {
        setView({ kind: 'error', message: 'Something went wrong loading Vibe Find.' });
      } else if (data?.view === 'results') {
        setView({ kind: 'results', artworks: data.artworks ?? [] });
      } else {
        setView((v) => (v.kind === 'sent' ? v : { kind: 'picker' }));
        if (data?.subject) setVibe((v) => (v.subject ? v : { ...v, subject: data.subject! }));
      }
    });
  }, []);

  const { app, error } = useApp({
    appInfo: { name: 'Vibe Find Art', version: '1.0.0' },
    capabilities: {},
    autoResize: true,
    onAppCreated,
  });

  const openLink = (url: string) => {
    app?.openLink({ url }).catch(() => window.open(url, '_blank', 'noopener'));
  };

  const finish = async () => {
    if (!app) return;
    setView({ kind: 'sent' });
    try {
      await app.sendMessage({ role: 'user', content: [{ type: 'text', text: describeVibe(vibe) }] });
    } catch {
      setView({ kind: 'error', message: "Couldn't send your vibe to the chat. Try again." });
      setStage(3);
    }
  };

  const next = () => (stage < 3 ? setStage(stage + 1) : finish());

  if (error) return <Message text={`Couldn't connect: ${error.message}`} />;

  return (
    <div className="bg-[#F5F5DC] text-[#2C2C2C] selection:bg-[#2C2C2C] selection:text-[#F5F5DC] rounded-2xl overflow-hidden">
      <div className="px-6 pt-5 flex justify-between items-center">
        <span className="text-[10px] tracking-[0.5em] uppercase opacity-60">Vibe Find Art</span>
        {view.kind === 'picker' && (
          <div className="flex items-center gap-5">
            <span className="text-[8px] tracking-[0.2em] opacity-40 italic">Stage {stage + 1} of 4</span>
            {stage > 0 && (
              <button onClick={() => setStage(stage - 1)} className="text-[10px] tracking-[0.3em] uppercase opacity-50 hover:opacity-100 transition-opacity">
                Back
              </button>
            )}
          </div>
        )}
      </div>

      {view.kind === 'loading' && <Message text="Opening…" />}
      {view.kind === 'error' && <Message text={view.message} />}
      {view.kind === 'sent' && <Message text="Your vibe has been sent. Searching art history…" />}
      {view.kind === 'results' && (
        <ArtworkResult
          artworks={view.artworks}
          onOpenLink={openLink}
          onFullscreen={
            app?.getHostContext()?.availableDisplayModes?.includes('fullscreen')
              ? () => app.requestDisplayMode({ mode: 'fullscreen' }).catch(() => {})
              : undefined
          }
        />
      )}
      {view.kind === 'picker' && (
        <>
          {stage === 0 && <SubjectInput value={vibe.subject} onChange={(subject) => setVibe({ ...vibe, subject })} onNext={next} />}
          {stage === 1 && <TriangleField onChange={(visualLogic) => setVibe((v) => ({ ...v, visualLogic }))} onNext={next} />}
          {stage === 2 && <MeaningSlider value={vibe.meaningShape} onChange={(meaningShape) => setVibe({ ...vibe, meaningShape })} onNext={next} />}
          {stage === 3 && <EmotionPlane onChange={(emotionalTone) => setVibe((v) => ({ ...v, emotionalTone }))} onNext={next} />}
        </>
      )}
    </div>
  );
};

const Message: React.FC<{ text: string }> = ({ text }) => (
  <p className="px-6 py-12 text-center text-[10px] tracking-[0.4em] uppercase opacity-40 italic animate-fade-in">{text}</p>
);

export default WidgetApp;
