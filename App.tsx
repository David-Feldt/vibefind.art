import React, { useState } from 'react';

/**
 * vibefind.art is now a front door: Vibe Find runs inside Claude and ChatGPT as
 * an MCP App (see api/mcp.ts and widget/). This page explains it and gives
 * visitors the connector URL.
 */
const connectorUrl = `${window.location.origin}/api/mcp`;

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[10px] tracking-[0.4em] uppercase opacity-50 mb-4">{children}</p>
);

const Steps: React.FC<{ name: string; steps: React.ReactNode[] }> = ({ name, steps }) => (
  <div className="border border-[#2C2C2C]/15 p-8">
    <h3 className="serif text-3xl font-light mb-6">{name}</h3>
    <ol className="space-y-3 text-sm font-light text-[#2C2C2C]/75 leading-relaxed list-decimal list-inside">
      {steps.map((s, i) => <li key={i}>{s}</li>)}
    </ol>
  </div>
);

const App: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(connectorUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5DC] text-[#2C2C2C] selection:bg-[#2C2C2C] selection:text-[#F5F5DC]">
      <div className="fixed inset-0 pointer-events-none opacity-15">
        <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-blue-200/30 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[60%] h-[60%] bg-rose-200/30 blur-[150px] rounded-full" />
      </div>

      <nav className="relative z-10 p-8">
        <span className="text-[10px] tracking-[0.5em] uppercase opacity-60">Vibe Find Art</span>
      </nav>

      <main className="relative z-10 max-w-4xl mx-auto px-6">
        <section className="text-center pt-16 pb-24 animate-fade-in">
          <h1 className="serif text-5xl md:text-7xl font-light mb-6 tracking-tight">
            Find the art that matches your vibe
          </h1>
          <p className="text-[#2C2C2C]/60 italic text-lg max-w-2xl mx-auto leading-relaxed">
            Describe a concept, place it on visual and emotional scales, and discover real historical
            masterpieces that resonate. Vibe Find now lives inside Claude and ChatGPT.
          </p>
        </section>

        <section className="pb-24">
          <Eyebrow>Your connector URL</Eyebrow>
          <div className="flex items-stretch border border-[#2C2C2C]/20 bg-[#F5F5DC]/60">
            <code className="flex-1 px-5 py-4 text-sm md:text-base font-light overflow-x-auto whitespace-nowrap">
              {connectorUrl}
            </code>
            <button
              onClick={copy}
              className="px-8 text-[10px] tracking-[0.4em] uppercase border-l border-[#2C2C2C]/20 hover:bg-[#2C2C2C] hover:text-[#F5F5DC] transition-all duration-500"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-8 pb-24">
          <Steps
            name="Claude"
            steps={[
              <>Open <strong className="font-normal">Settings → Connectors</strong>.</>,
              <>Choose <strong className="font-normal">Add custom connector</strong>.</>,
              <>Name it “Vibe Find” and paste the URL above.</>,
              <>In a chat, enable Vibe Find from the tools menu.</>,
            ]}
          />
          <Steps
            name="ChatGPT"
            steps={[
              <>Open <strong className="font-normal">Settings → Apps</strong>.</>,
              <>Under advanced settings, turn on <strong className="font-normal">Developer mode</strong>.</>,
              <>Create an app named “Vibe Find” with the URL above.</>,
              <>In a chat, pick Vibe Find from the apps menu.</>,
            ]}
          />
        </section>

        <section className="pb-32 text-center">
          <Eyebrow>Then try</Eyebrow>
          <div className="space-y-3 serif text-2xl md:text-3xl font-light italic text-[#2C2C2C]/80">
            <p>“Open Vibe Find”</p>
            <p>“Find me art that feels like a foggy harbor at dawn”</p>
            <p>“Something like that, but warmer and more 1800s”</p>
          </div>
          <p className="mt-12 text-sm text-[#2C2C2C]/50 font-light max-w-xl mx-auto leading-relaxed">
            Vibe Find uses your own Claude or ChatGPT plan to pick the artworks, then finds real images and
            sources for each one. Keep chatting to refine the results.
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
};

export default App;
