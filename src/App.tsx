/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useRef, useState } from 'react';
import { MonumentCanvas } from './components/MonumentCanvas';

const EMAIL = 'farid.parsa@outlook.com';

export const PANEL_TEXT = {
  title: 'Farid Parsa',
  body: 'Systems researcher and builder in New Bedford, MA. Focused on local-first software, human-AI control, and technology management.',
};

export default function App() {
  const triggerFallRef = useRef<(() => void) | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSceneReady = useCallback((triggerFall: () => void) => {
    triggerFallRef.current = triggerFall;
  }, []);

  const handleInteract = useCallback(() => {
    triggerFallRef.current?.();
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'A' || tag === 'BUTTON') return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      triggerFallRef.current?.();
    }
  }, []);

  const handleCopyEmail = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const markCopied = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(markCopied).catch(() => {
        const input = document.createElement('input');
        input.value = EMAIL;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        markCopied();
      });
    } else {
      const input = document.createElement('input');
      input.value = EMAIL;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      markCopied();
    }
  }, []);

  const stopPropagation = useCallback((event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
  }, []);

  return (
    <main
      role="button"
      tabIndex={0}
      onClick={handleInteract}
      onKeyDown={handleKeyDown}
      className="relative h-screen w-screen overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#262626]/40 focus-visible:ring-inset"
      aria-label="Click anywhere on the scene to make the climber slip and begin again"
    >
      {/* Hidden SVG filter for deckled handmade Xuan paper edges */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="handmade-paper-edge" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="4" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <MonumentCanvas onSceneReady={handleSceneReady} />

      {/* Single quiet handmade paper slip */}
      <section
        aria-label="Introduction"
        className="panel-enter pointer-events-none fixed bottom-5 left-4 right-4 z-10 isolate mx-auto max-w-[19.5rem] px-6 py-5 text-[#2a2824] md:bottom-auto md:left-[7vw] md:right-auto md:top-[30vh] md:mx-0 md:w-[19.5rem] md:max-w-none md:px-7 md:py-6"
      >
        {/* Torn handmade Xuan paper background (kept separate so text stays crisp) */}
        <div className="handmade-paper-sheet absolute inset-0 -z-10 overflow-hidden">
          <svg
            className="h-full w-full opacity-[0.42] mix-blend-multiply"
            viewBox="0 0 320 190"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Delicate mulberry fibers & organic paper flecks */}
            <path d="M18 32 Q34 26 48 34" stroke="#9e8e70" strokeWidth="0.6" fill="none" opacity="0.5" />
            <path d="M242 22 Q264 31 286 24" stroke="#a69578" strokeWidth="0.55" fill="none" opacity="0.45" />
            <path d="M64 148 Q84 156 106 144" stroke="#8e7d60" strokeWidth="0.5" fill="none" opacity="0.4" />
            <path d="M214 134 Q228 128 248 139" stroke="#9c8c6e" strokeWidth="0.55" fill="none" opacity="0.42" />
            <path d="M148 56 Q162 49 175 58" stroke="#aa9a7c" strokeWidth="0.45" fill="none" opacity="0.38" />
            <path d="M26 102 Q36 116 30 132" stroke="#958468" strokeWidth="0.5" fill="none" opacity="0.35" />
            <path d="M286 78 Q294 98 282 114" stroke="#9b8a6c" strokeWidth="0.5" fill="none" opacity="0.36" />
            <path d="M118 168 Q138 162 152 172" stroke="#8d7c5e" strokeWidth="0.45" fill="none" opacity="0.38" />
            <circle cx="42" cy="76" r="0.8" fill="#8b7a5e" opacity="0.35" />
            <circle cx="196" cy="40" r="0.7" fill="#7d6e54" opacity="0.3" />
            <circle cx="268" cy="156" r="0.9" fill="#8c7b60" opacity="0.32" />
            <circle cx="132" cy="118" r="0.65" fill="#7e6f56" opacity="0.28" />
            <circle cx="88" cy="24" r="0.75" fill="#8f7f62" opacity="0.28" />
            <circle cx="294" cy="48" r="0.7" fill="#837359" opacity="0.26" />
          </svg>
        </div>

        <h1 className="font-serif text-[1.45rem] font-normal leading-[1.22] tracking-[-0.015em] text-[#23211c] [text-wrap:balance]">
          {PANEL_TEXT.title}
        </h1>
        <p className="mt-2.5 text-[0.88rem] leading-[1.64] text-[#4b473f]">
          {PANEL_TEXT.body}
        </p>

        <nav
          aria-label="Links"
          onClick={stopPropagation}
          className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-[#9e8e70]/35 pt-3 text-[0.8rem] font-medium tracking-[0.005em] text-[#3d3932]"
        >
          <a
            href="https://faridparsa.github.io/shermanSt/"
            className="border-b border-[#9e8e70]/55 pb-px transition-colors hover:border-[#23211c] hover:text-[#23211c]"
          >
            Sherman St
          </a>
          <a
            href="https://faridparsa.github.io/oak/"
            className="border-b border-[#9e8e70]/55 pb-px transition-colors hover:border-[#23211c] hover:text-[#23211c]"
          >
            Oak Studio
          </a>
          <a
            href="https://github.com/faridparsa"
            className="border-b border-[#9e8e70]/55 pb-px transition-colors hover:border-[#23211c] hover:text-[#23211c]"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            title="Copy email address"
            aria-label="Copy email address to clipboard"
            className="cursor-pointer border-b border-[#9e8e70]/55 bg-transparent p-0 pb-px font-sans text-[0.8rem] font-medium tracking-[0.005em] text-[#3d3932] transition-colors hover:border-[#23211c] hover:text-[#23211c]"
          >
            {copied ? 'Email copied' : 'Email'}
          </button>
        </nav>
      </section>
    </main>
  );
}
