import React from 'react';
import { TranscriptData } from '../types';
import { History, X, ChevronRight, FileText, Trash2 } from 'lucide-react';

interface SessionHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  history: TranscriptData[];
  onSelect: (item: TranscriptData) => void;
  onClearHistory: () => void;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({
  isOpen,
  onClose,
  history,
  onSelect,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end transition">
      <div className="w-full max-w-md bg-[#0d0d12] h-full shadow-2xl flex flex-col border-l border-white/10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#050508]">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-violet-400" />
            <h3 className="font-bold text-base text-white tracking-tight">
              Session History
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                title="Clear all session history"
                className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto touch-scroll p-4 space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-semibold text-white/50">No recent transcripts</p>
              <p className="text-xs mt-1 font-mono">Transcribe a Reel to save it to session cache.</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="w-full text-left p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-violet-500/40 transition group flex items-center justify-between"
              >
                <div className="pr-2">
                  <h4 className="text-xs font-bold text-white group-hover:text-violet-300 transition line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-[11px] font-mono text-white/40 mt-1.5 flex items-center gap-2">
                    <span className="text-violet-300/80">{item.detectedLanguage}</span>
                    <span>•</span>
                    <span>{item.durationFormatted}</span>
                    <span>•</span>
                    <span>{item.wpm} WPM</span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-violet-400 transition shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
