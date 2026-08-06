import React from 'react';
import { Instagram, Download, Music, X, Music2 } from 'lucide-react';
import { AudioExtractionResult, ProcessingStep } from '../types';

interface ReelToMp3SectionProps {
  url: string;
  setUrl: (val: string) => void;
  onConvertUrl: () => void;
  onClear: () => void;
  isProcessing: boolean;
  processingStep: ProcessingStep;
  progressMessage: string;
  result: AudioExtractionResult | null;
  onDownloadAudio: (res: AudioExtractionResult) => void;
}

export const ReelToMp3Section: React.FC<ReelToMp3SectionProps> = ({
  url,
  setUrl,
  onConvertUrl,
  onClear,
  isProcessing,
  processingStep,
  progressMessage,
  result,
  onDownloadAudio,
}) => {
  return (
    <div className="space-y-6">
      {/* Input Box Card */}
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-600/20 via-violet-600/20 to-indigo-600/20 rounded-3xl blur-xl opacity-60 pointer-events-none"></div>

        <div className="relative bg-[#0d0d12]/90 backdrop-blur-xl rounded-2xl p-5 sm:p-7 border border-white/10 shadow-2xl transition space-y-5">
          {/* Title & Short Description */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Instagram className="w-5 h-5 text-fuchsia-400" />
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Instagram Reel to MP3 Converter
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                Extract high-definition audio tracks from Instagram Reels into downloadable MP3 files.
              </p>
            </div>

            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20 shrink-0 self-start sm:self-auto">
              HD AUDIO MP3
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (url.trim() && !isProcessing) {
                onConvertUrl();
              }
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                <Music2 className="w-5 h-5 text-fuchsia-400" />
              </div>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste Instagram Reel URL (e.g. https://www.instagram.com/reel/...)"
                disabled={isProcessing}
                className="w-full pl-12 pr-10 py-3.5 rounded-xl bg-[#050508] border border-white/15 text-white placeholder-white/30 text-xs sm:text-sm font-medium transition outline-none focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20"
              />
              {url && !isProcessing && (
                <button
                  type="button"
                  onClick={onClear}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-white/40 hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!url.trim() || isProcessing}
              className="min-h-[48px] px-8 py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide uppercase shadow-lg shadow-fuchsia-900/30 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2.5 shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{isProcessing ? 'Converting...' : 'Extract Reel Audio'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Conversion Processing Loader */}
      {isProcessing && (
        <div className="bg-[#0b0b10] border border-fuchsia-500/30 rounded-2xl p-6 text-center space-y-4 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center mx-auto animate-bounce">
            <Music className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Extracting Reel HD Audio Track</h3>
            <p className="text-xs text-fuchsia-300/80 mt-1 font-mono">{progressMessage || 'Processing Instagram audio stream...'}</p>
          </div>
          <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-fuchsia-500 to-violet-500 h-full rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>
      )}

      {/* MP3 Result Card */}
      {result && !isProcessing && (
        <div className="bg-[#0b0b10] border border-fuchsia-500/40 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-black/60 border border-white/10 overflow-hidden shrink-0">
                <img
                  src={result.thumbnailUrl}
                  alt={result.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-fuchsia-400 block">
                  Instagram Reel Audio Ready
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">{result.title}</h3>
                <p className="text-xs text-white/50">Instagram Reel Audio Stream</p>
              </div>
            </div>

            <button
              onClick={() => onDownloadAudio(result)}
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-fuchsia-900/40 transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download MP3 ({result.fileSizeFormatted})</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block font-semibold">Duration</span>
              <span className="text-sm font-bold text-white mt-0.5 block">{result.durationFormatted}</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block font-semibold">Audio Bitrate</span>
              <span className="text-sm font-bold text-fuchsia-300 mt-0.5 block">320 kbps</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block font-semibold">File Format</span>
              <span className="text-sm font-bold text-white mt-0.5 block">MP3 Audio</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block font-semibold">File Size</span>
              <span className="text-sm font-bold text-emerald-400 mt-0.5 block">{result.fileSizeFormatted}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
