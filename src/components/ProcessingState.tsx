import React from 'react';
import { ProcessingStep } from '../types';
import { Download, FileAudio, Sparkles, CheckCircle2, Loader2 } from 'lucide-react';

interface ProcessingStateProps {
  step: ProcessingStep;
  progressMessage?: string;
}

export const ProcessingState: React.FC<ProcessingStateProps> = ({
  step,
  progressMessage,
}) => {
  const stepsList = [
    { key: 'downloading', label: 'Downloading Reel', icon: Download },
    { key: 'extracting', label: 'Extracting Audio Track', icon: FileAudio },
    { key: 'transcribing', label: 'Multilingual Verbatim STT', icon: Sparkles },
    { key: 'formatting', label: 'Timestamps & Metrics', icon: CheckCircle2 },
  ];

  const getStepStatus = (stepKey: string) => {
    const order = ['downloading', 'extracting', 'transcribing', 'formatting', 'complete'];
    const currentIndex = order.indexOf(step);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex > stepIndex) return 'completed';
    if (currentIndex === stepIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-[#0d0d12]/90 backdrop-blur-xl rounded-3xl p-6 border border-white/10 shadow-2xl my-6 transition">
      <div className="flex items-center gap-3.5 mb-6">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-300 border border-violet-500/20 flex items-center justify-center animate-pulse shadow-[0_0_15px_rgba(139,92,246,0.3)]">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Extracting & Transcribing Reel Media...
          </h2>
          <p className="text-xs text-white/50 font-mono mt-0.5">
            {progressMessage || 'Analyzing verbatim speech, filler words, and pauses...'}
          </p>
        </div>
      </div>

      {/* Steps List */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {stepsList.map((item) => {
          const status = getStepStatus(item.key);
          const IconComponent = item.icon;

          return (
            <div
              key={item.key}
              className={`p-3.5 rounded-2xl border transition flex items-center gap-3 ${
                status === 'completed'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                  : status === 'active'
                  ? 'bg-violet-500/20 border-violet-500/40 text-violet-200 ring-1 ring-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                  : 'bg-white/5 border-white/10 text-white/30'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                  status === 'completed'
                    ? 'bg-emerald-500 text-black'
                    : status === 'active'
                    ? 'bg-violet-600 text-white animate-pulse'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                {status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : status === 'active' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <IconComponent className="w-4 h-4" />
                )}
              </div>
              <span className="text-xs font-semibold line-clamp-1 tracking-tight">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
