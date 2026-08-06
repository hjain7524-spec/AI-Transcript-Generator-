import React, { useState, useRef } from 'react';
import { Instagram, Play, Upload, X, Sparkles, FileAudio, Link } from 'lucide-react';

interface UrlInputSectionProps {
  url: string;
  setUrl: (val: string) => void;
  onTranscribeUrl: () => void;
  onTranscribeFile: (file: File) => void;
  onClear: () => void;
  isProcessing: boolean;
  activeTab?: 'url' | 'upload';
  onTabChange?: (tab: 'url' | 'upload') => void;
}

export const UrlInputSection: React.FC<UrlInputSectionProps> = ({
  url,
  setUrl,
  onTranscribeUrl,
  onTranscribeFile,
  onClear,
  isProcessing,
  activeTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<'url' | 'upload'>('url');
  const currentTab = activeTab !== undefined ? activeTab : internalTab;

  const handleTabClick = (tab: 'url' | 'upload') => {
    if (onTabChange) {
      onTabChange(tab);
    }
    setInternalTab(tab);
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
    }
  };

  const handleFileUploadSubmit = () => {
    if (selectedFile) {
      onTranscribeFile(selectedFile);
    }
  };

  return (
    <div className="relative mb-6">
      {/* Glow aura backdrop */}
      <div className="absolute -inset-1 bg-gradient-to-r from-violet-600/20 via-fuchsia-600/20 to-violet-600/20 rounded-3xl blur-xl opacity-60 pointer-events-none"></div>

      <div className="relative bg-[#0d0d12]/90 backdrop-blur-xl rounded-2xl p-5 sm:p-7 border border-white/10 shadow-2xl transition space-y-5">
        {/* Title & One-Line Description */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Instagram className="w-5 h-5 text-fuchsia-400" />
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Instagram Reel Transcriber
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/60 mt-1">
              Convert public Instagram Reels and audio files into verbatim transcripts with timestamps and AI analysis.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono tracking-wider text-violet-300 uppercase px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Multilingual STT Engine</span>
          </div>
        </div>

        {/* Input Method Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => handleTabClick('url')}
            className={`flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer ${
              currentTab === 'url'
                ? 'bg-white text-black shadow-md shadow-white/10'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Link className="w-4 h-4 text-violet-500 shrink-0" />
            <span>Reel URL Link</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabClick('upload')}
            className={`flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer ${
              currentTab === 'upload'
                ? 'bg-white text-black shadow-md shadow-white/10'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Upload className="w-4 h-4 text-fuchsia-400 shrink-0" />
            <span>Upload Audio / Video</span>
          </button>
        </div>

        {/* URL INPUT TAB */}
        {currentTab === 'url' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (url.trim() && !isProcessing) {
                onTranscribeUrl();
              }
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30">
                <Instagram className="w-5 h-5 text-fuchsia-400" />
              </div>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste Instagram Reel URL (e.g. https://www.instagram.com/reel/...)"
                disabled={isProcessing}
                className="w-full pl-12 pr-10 py-3.5 rounded-xl bg-[#050508] border border-white/15 text-white placeholder-white/30 text-xs sm:text-sm focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition disabled:opacity-60 font-sans"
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
              className="min-h-[48px] px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide uppercase shadow-lg shadow-violet-900/30 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isProcessing ? 'Processing...' : 'Transcribe Reel'}</span>
            </button>
          </form>
        )}

        {/* UPLOAD FILE TAB */}
        {currentTab === 'upload' && (
          <div className="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-white/20 hover:border-violet-500/60 rounded-2xl p-6 sm:p-8 text-center bg-[#050508]/60 cursor-pointer transition group"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="audio/*,video/*"
                className="hidden"
              />
              <div className="w-12 h-12 mx-auto rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 flex items-center justify-center mb-3 group-hover:scale-110 transition shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                <FileAudio className="w-6 h-6" />
              </div>
              {selectedFile ? (
                <div>
                  <p className="text-sm font-bold text-white">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-white/50 mt-1 font-mono">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for Speech AI
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-white/90">
                    Click or Drag & Drop Reel Audio/Video File
                  </p>
                  <p className="text-xs text-white/40 mt-1 font-mono">
                    MP3, WAV, MP4, M4A, MOV (Up to 50MB)
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition"
                >
                  Clear File
                </button>
              )}
              <button
                type="button"
                disabled={!selectedFile || isProcessing}
                onClick={handleFileUploadSubmit}
                className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 transition shadow-lg disabled:opacity-40 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Transcribe Media</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
