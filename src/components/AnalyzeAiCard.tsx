import React from 'react';
import { BrainCircuit, Sparkles, Loader2, Target, BookOpen, Zap, Volume2, ListChecks, ArrowRight } from 'lucide-react';

interface AnalyzeAiCardProps {
  onAnalyze: () => void;
  isAnalyzing: boolean;
  progressMessage?: string;
}

export const AnalyzeAiCard: React.FC<AnalyzeAiCardProps> = ({
  onAnalyze,
  isAnalyzing,
  progressMessage = 'Analyzing transcript hooks, story arc & marketing psychology with Gemini...',
}) => {
  return (
    <div className="bg-[#0b0b12]/90 border border-violet-500/30 rounded-3xl p-6 sm:p-8 my-6 text-white shadow-2xl backdrop-blur-xl relative overflow-hidden group">
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600/30 to-fuchsia-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300 shrink-0 shadow-lg shadow-violet-900/30">
            <BrainCircuit className="w-6 h-6 text-violet-300" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                🧠 AI Content Analysis
              </span>
            </div>
            <p className="text-sm font-semibold text-violet-300">
              Need deeper insights?
            </p>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Analyze this transcript using AI to understand its content structure and marketing elements.
            </p>
          </div>
        </div>

        {/* Bullet points feature list */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> AI can generate:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-medium text-white/90">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <Target className="w-4 h-4 text-violet-400 shrink-0" />
              <span>• Hook Analysis</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <BookOpen className="w-4 h-4 text-fuchsia-400 shrink-0" />
              <span>• Story Structure</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <BrainCircuit className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>• Psychological Triggers</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>• CTA Analysis</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>• Speaking Analysis</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/5">
              <ListChecks className="w-4 h-4 text-purple-400 shrink-0" />
              <span>• Content Summary</span>
            </div>
          </div>
        </div>

        {/* Primary Action Button & Progress Indicator */}
        <div className="pt-2">
          {isAnalyzing ? (
            <div className="p-5 rounded-2xl bg-violet-950/40 border border-violet-500/40 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left animate-pulse">
              <Loader2 className="w-6 h-6 text-violet-400 animate-spin shrink-0" />
              <div>
                <span className="text-sm font-bold text-violet-200 block">
                  Generating AI Analysis...
                </span>
                <span className="text-xs text-white/60">
                  {progressMessage}
                </span>
              </div>
            </div>
          ) : (
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-xl shadow-violet-900/40 border border-violet-400/30 transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5 group cursor-pointer"
            >
              <BrainCircuit className="w-5 h-5 text-fuchsia-200" />
              <span>Analyze with AI</span>
              <ArrowRight className="w-4 h-4 text-white/70 group-hover:translate-x-1 transition" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
