import React from 'react';
import { Sparkles, Sun, Moon, Instagram, Youtube, Headphones, Music, History, Layers } from 'lucide-react';
import { SuiteTool } from '../types';

interface NavbarProps {
  activeTool: SuiteTool;
  setActiveTool: (tool: SuiteTool) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  sessionCount: number;
  onOpenHistory: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTool,
  setActiveTool,
  darkMode,
  setDarkMode,
  sessionCount,
  onOpenHistory,
}) => {
  const tools: { id: SuiteTool; label: string; shortLabel: string; icon: any; color: string }[] = [
    {
      id: 'insta-transcriber',
      label: 'Instagram Reel Transcriber',
      shortLabel: 'Reel Transcriber',
      icon: Instagram,
      color: 'text-fuchsia-400',
    },
    {
      id: 'yt-transcriber',
      label: 'YouTube Video Transcriber',
      shortLabel: 'YouTube Transcriber',
      icon: Youtube,
      color: 'text-red-400',
    },
    {
      id: 'yt-mp3',
      label: 'YouTube to MP3',
      shortLabel: 'YouTube MP3',
      icon: Headphones,
      color: 'text-amber-400',
    },
    {
      id: 'reel-mp3',
      label: 'Instagram Reel to MP3',
      shortLabel: 'Reel MP3',
      icon: Music,
      color: 'text-violet-400',
    },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/10 bg-[#050505]/90 transition-colors">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Top Header Bar */}
        <div className="h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Platform Logo & Brand Name */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-amber-500 rounded-xl p-0.5 shadow-[0_0_20px_rgba(168,85,247,0.35)] flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-fuchsia-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-light tracking-tight text-base sm:text-xl text-white">
                  CONTENT <span className="font-bold tracking-normal text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-300 to-amber-300">AI SUITE</span>
                </h1>
                <span className="hidden xs:inline-block text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  PRO v3.0
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-white/40 uppercase tracking-[0.16em] hidden md:block mt-0.5">
                All-In-One Social Media Transcriber & Audio Extractor Engine
              </p>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* System Ready Badge */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981] animate-pulse"></div>
              <span className="text-[10px] font-medium tracking-widest text-white/60 uppercase">
                4 AI Tools Online
              </span>
            </div>

            {sessionCount > 0 && (
              <button
                onClick={onOpenHistory}
                className="min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition flex items-center gap-1.5"
              >
                <History className="w-4 h-4 text-violet-400" />
                <span className="hidden sm:inline">History</span>
                <span className="bg-violet-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {sessionCount}
                </span>
              </button>
            )}

            {/* Light/Dark Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              className="min-h-[40px] min-w-[40px] p-2.5 rounded-xl text-white/70 bg-white/5 hover:bg-white/10 hover:text-white transition border border-white/10 flex items-center justify-center"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-violet-300" />
              )}
            </button>
          </div>
        </div>

        {/* Tool Navigation Bar (Tabs) */}
        <div className="flex items-center gap-1 sm:gap-2 pb-2.5 overflow-x-auto no-scrollbar border-t border-white/5 pt-2.5">
          {tools.map((t) => {
            const Icon = t.icon;
            const isActive = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/40 border border-violet-400/30'
                    : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : t.color}`} />
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};


