import React from 'react';

/**
 * Vibe Find is deprecated. This is now a static page: what it was, with
 * screenshots of the picker and gallery. The MCP server code (api/, widget/)
 * stays in the repo for reference but is not deployed (see .vercelignore).
 */

const steps: { src: string; title: string; caption: string; wide?: boolean }[] = [
  { src: '/screenshots/1-concept.png', title: 'Describe a concept', caption: 'A vibe, an idea, an aesthetic, anything.' },
  { src: '/screenshots/2-visual-logic.png', title: 'Visual logic', caption: 'Abstract ↔ structured, muted ↔ vibrant.' },
  { src: '/screenshots/3-meaning.png', title: 'Action or state', caption: 'Something happening, or something being.' },
  { src: '/screenshots/4-emotion.png', title: 'Emotional tone', caption: 'Calm ↔ intense, harmonious ↔ unsettling.' },
  {
    src: '/screenshots/5-gallery.png',
    title: 'The gallery',
    caption: 'The model picked real artworks; the server found images and Wikipedia sources for each.',
    wide: true,
  },
];

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[10px] tracking-[0.4em] uppercase opacity-50 mb-4">{children}</p>
);

const App: React.FC = () => (
  <div className="min-h-screen bg-[#F5F5DC] text-[#2C2C2C] selection:bg-[#2C2C2C] selection:text-[#F5F5DC]">
    <div className="fixed inset-0 pointer-events-none opacity-15">
      <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-blue-200/30 blur-[150px] rounded-full" />
      <div className="absolute bottom-0 left-0 w-[60%] h-[60%] bg-rose-200/30 blur-[150px] rounded-full" />
    </div>

    <nav className="relative z-10 p-8">
      <span className="text-[10px] tracking-[0.5em] uppercase opacity-60">Vibe Find Art</span>
    </nav>

    <main className="relative z-10 max-w-4xl mx-auto px-6">
      <section className="text-center pt-16 pb-20 animate-fade-in">
        <p className="inline-block text-[10px] tracking-[0.4em] uppercase border border-[#2C2C2C]/30 px-4 py-2 mb-10">
          Deprecated
        </p>
        <h1 className="serif text-5xl md:text-7xl font-light mb-6 tracking-tight">
          Find the art that matched your vibe
        </h1>
        <p className="text-[#2C2C2C]/60 italic text-lg max-w-2xl mx-auto leading-relaxed">
          Vibe Find was an app for Claude and ChatGPT: describe a concept, place it on visual and emotional
          scales, and discover real historical masterpieces that resonate. It is no longer running. This is
          what it looked like.
        </p>
      </section>

      <section className="pb-24 space-y-20">
        {steps.map((s, i) => (
          <figure key={s.src} className={s.wide ? '' : 'max-w-2xl mx-auto'}>
            <Eyebrow>{s.wide ? 'Result' : `Step ${i + 1}`}</Eyebrow>
            <h2 className="serif text-3xl font-light mb-2">{s.title}</h2>
            <figcaption className="text-sm font-light text-[#2C2C2C]/60 mb-6">{s.caption}</figcaption>
            <img
              src={s.src}
              alt={s.title}
              loading="lazy"
              className="w-full border border-[#2C2C2C]/15 rounded-2xl shadow-[0_20px_60px_-30px_rgba(44,44,44,0.35)]"
            />
          </figure>
        ))}
      </section>

      <section className="pb-32 text-center">
        <Eyebrow>Why it was retired</Eyebrow>
        <p className="text-sm text-[#2C2C2C]/60 font-light max-w-xl mx-auto leading-relaxed">
          The picker had to post your vibe into the chat as a message so the model would choose the artworks,
          and chat apps don't yet offer a way to do that invisibly. Asking Claude or ChatGPT for art in plain
          words works just as well.
        </p>
      </section>
    </main>

    <footer className="relative z-10 p-8 text-center">
      <p className="text-[10px] tracking-[0.2em] opacity-40">
        Made by David Feldt - <a href="https://buymeacoffee.com/davidfeldt" target="_blank" rel="noopener noreferrer" className="hover:opacity-100 transition-opacity">Buy me a coffee</a>
      </p>
    </footer>
  </div>
);

export default App;
