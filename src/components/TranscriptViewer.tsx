import React, { useState, useRef } from 'react';
import { TranscriptData, ViewingMode } from '../types';
import { AnalyzeAiCard } from './AnalyzeAiCard';
import {
  copyTranscriptToClipboard,
  downloadTXT,
  downloadDOCX,
  downloadPDF,
  downloadSRT,
  downloadVTT,
  downloadMarkdown,
  downloadJSON,
} from '../lib/exportUtils';
import {
  Copy,
  Download,
  FileText,
  FileCode,
  FileSpreadsheet,
  Check,
  Search,
  RefreshCw,
  Trash2,
  Clock,
  Sparkles,
  Smile,
  Hash,
  Maximize2,
  Minimize2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface TranscriptViewerProps {
  data: TranscriptData;
  onClear: () => void;
  onNewTranscript: () => void;
  onAnalyzeAi?: () => void;
  isAnalyzingAi?: boolean;
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({
  data,
  onClear,
  onNewTranscript,
  onAnalyzeAi,
  isAnalyzingAi,
}) => {
  const [viewingMode, setViewingMode] = useState<ViewingMode>('none');
  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const contentRef = useRef<HTMLDivElement>(null);

  const handleCopy = async () => {
    const success = await copyTranscriptToClipboard(data, viewingMode);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: contentRef.current.scrollHeight, behavior: 'smooth' });
    }
  };

  // Compute search match count
  const getMatchCount = () => {
    if (!searchTerm.trim()) return 0;
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return (data.verbatimText.match(regex) || []).length;
  };

  const matchCount = getMatchCount();

  /**
   * Helper to highlight emotion tags like (laughs), (sighs) or [pause] or searched keywords
   */
  const renderFormattedLine = (text: string) => {
    if (!text) return null;

    // Split text by parenthetical emotions or pause brackets
    const parts = text.split(/(\([^)]+\)|\[[^\]]+\])/g);

    return (
      <span>
        {parts.map((part, idx) => {
          if (part.startsWith('(') && part.endsWith(')')) {
            return (
              <span
                key={idx}
                className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-semibold text-xs border border-amber-500/30"
              >
                <Smile className="w-3 h-3 text-amber-400" />
                {part}
              </span>
            );
          }
          if (part.startsWith('[') && part.endsWith(']')) {
            return (
              <span
                key={idx}
                className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono text-xs border border-purple-500/30"
              >
                <Clock className="w-3 h-3 text-purple-400" />
                {part}
              </span>
            );
          }

          // If searching, highlight matches
          if (searchTerm.trim()) {
            const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            const searchParts = part.split(regex);
            return (
              <span key={idx}>
                {searchParts.map((sub, sIdx) =>
                  sub.toLowerCase() === searchTerm.toLowerCase() ? (
                    <mark key={sIdx} className="bg-amber-400 text-black font-bold rounded px-1">
                      {sub}
                    </mark>
                  ) : (
                    sub
                  )
                )}
              </span>
            );
          }

          return <span key={idx}>{part}</span>;
        })}
      </span>
    );
  };

  // Split verbatim into line paragraphs for line-number mode
  const rawLines = data.verbatimText.split(/(?<=[.!?])\s+/).filter(Boolean);

  return (
    <div className="bg-[#0d0d12]/90 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl transition overflow-hidden my-6">
      {/* Top Title & Quick Actions */}
      <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#050508]/80">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" /> Verbatim Extraction
            </span>
            <span className="text-xs font-mono text-white/40">
              {new Date(data.createdAt).toLocaleTimeString()}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-1.5 line-clamp-1 tracking-tight">
            {data.title}
          </h2>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onNewTranscript}
            className="px-4 py-2 rounded-xl text-xs font-bold text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 transition flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Extract</span>
          </button>
          <button
            onClick={onClear}
            className="px-4 py-2 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Toolbar: Viewing Mode Tabs, Line Numbers, Expand & Search */}
      <div className="p-3.5 sm:p-4 border-b border-white/10 bg-[#08080c] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Viewing Mode Tabs with horizontal touch scroll */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 overflow-x-auto touch-scroll no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 px-2 shrink-0 hidden sm:inline">
            Mode:
          </span>
          <button
            onClick={() => setViewingMode('none')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition shrink-0 ${
              viewingMode === 'none'
                ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            No Timestamps
          </button>
          <button
            onClick={() => setViewingMode('5sec')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition shrink-0 ${
              viewingMode === '5sec'
                ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            5s Intervals
          </button>
          <button
            onClick={() => setViewingMode('sentence')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition shrink-0 ${
              viewingMode === 'sentence'
                ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            Sentence Level
          </button>
        </div>

        {/* View Toggles & Local Search Input */}
        <div className="flex items-center gap-2">
          {/* Line Numbers Toggle */}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 shrink-0 ${
              showLineNumbers
                ? 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                : 'bg-white/5 text-white/40 border-white/10 hover:text-white'
            }`}
            title="Toggle Line Numbers"
          >
            <Hash className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lines</span>
          </button>

          {/* Jump Top / Bottom */}
          <button
            onClick={scrollToTop}
            title="Jump to Top"
            className="min-h-[38px] min-w-[38px] p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition flex items-center justify-center shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={scrollToBottom}
            title="Jump to Bottom"
            className="min-h-[38px] min-w-[38px] p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition flex items-center justify-center shrink-0"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          {/* Expand / Collapse */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse Height' : 'Expand Height'}
            className="min-h-[38px] min-w-[38px] p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition flex items-center justify-center shrink-0"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Search Input */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search transcript..."
              className="w-full min-h-[38px] pl-8 pr-12 py-1.5 rounded-xl text-xs bg-[#050508] border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50"
            />
            {searchTerm && (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded">
                {matchCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Transcript Content View with top/bottom scroll gradient cues */}
      <div className="relative">
        <div
          ref={contentRef}
          className={`p-5 sm:p-8 overflow-y-auto touch-scroll leading-relaxed text-white/90 bg-[#050508]/90 select-text font-serif transition-all ${
            isExpanded ? 'max-h-[850px]' : 'max-h-[420px] sm:max-h-[520px]'
          }`}
        >
          {/* VIEW MODE 1: NO TIMESTAMPS */}
          {viewingMode === 'none' && (
            <div className="text-base sm:text-lg tracking-normal font-normal space-y-3 font-sans">
              {showLineNumbers ? (
                rawLines.map((line, idx) => (
                  <div key={idx} className="flex items-start gap-3 hover:bg-white/5 p-1 rounded transition">
                    <span className="font-mono text-xs font-bold text-white/30 select-none w-8 shrink-0 text-right pt-1">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1">{renderFormattedLine(line)}</div>
                  </div>
                ))
              ) : (
                <p className="whitespace-pre-wrap">{renderFormattedLine(data.verbatimText)}</p>
              )}
            </div>
          )}

          {/* VIEW MODE 2: 5 SECONDS INTERVAL */}
          {viewingMode === '5sec' && (
            <div className="space-y-3 font-sans">
              {data.timestamps5s && data.timestamps5s.length > 0 ? (
                data.timestamps5s.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3 hover:border-violet-500/40 transition group"
                  >
                    {showLineNumbers && (
                      <span className="font-mono text-xs text-white/30 select-none w-6 shrink-0 pt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    )}
                    <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 shrink-0">
                      {item.time}
                    </span>
                    <div className="text-sm sm:text-base text-white/90 pt-0.5">
                      {renderFormattedLine(item.text)}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-white/50">{renderFormattedLine(data.verbatimText)}</p>
              )}
            </div>
          )}

          {/* VIEW MODE 3: SENTENCE-LEVEL */}
          {viewingMode === 'sentence' && (
            <div className="space-y-3 font-sans">
              {data.timestampsSentence && data.timestampsSentence.length > 0 ? (
                data.timestampsSentence.map((seg, idx) => (
                  <div
                    key={seg.id}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-fuchsia-500/40 transition flex items-start gap-3"
                  >
                    {showLineNumbers && (
                      <span className="font-mono text-xs text-white/30 select-none w-6 shrink-0 pt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="font-mono text-xs font-semibold text-fuchsia-300 bg-fuchsia-500/20 px-2 py-0.5 rounded border border-fuchsia-500/30">
                          {seg.startTime} → {seg.endTime}
                        </span>
                        {seg.emotion && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {seg.emotion}
                          </span>
                        )}
                      </div>
                      <div className="text-sm sm:text-base text-white/90 mt-1">
                        {renderFormattedLine(seg.text)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-white/50">{renderFormattedLine(data.verbatimText)}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM EXPORT & COPY ACTION BAR */}
      <div className="p-4 sm:p-5 border-t border-white/10 bg-[#08080c] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className={`min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shrink-0 ${
            copied
              ? 'bg-emerald-500 text-black'
              : 'bg-violet-600/20 border border-violet-500/30 text-violet-300 hover:bg-violet-600/30'
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'COPIED TO CLIPBOARD' : 'COPY TRANSCRIPT'}</span>
        </button>

        {/* Download Buttons Group with horizontal touch scroll */}
        <div className="relative flex items-center gap-2 overflow-x-auto touch-scroll pb-1 sm:pb-0">
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mr-1 hidden lg:inline shrink-0">
            EXPORT:
          </span>

          <button
            onClick={() => downloadTXT(data, viewingMode)}
            title="Download Plain Text (.txt)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span>TXT</span>
          </button>

          <button
            onClick={() => downloadDOCX(data, viewingMode)}
            title="Download Word Document (.doc)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
            <span>DOCX</span>
          </button>

          <button
            onClick={() => downloadPDF(data, viewingMode)}
            title="Download PDF Document (.pdf)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-red-400" />
            <span>PDF</span>
          </button>

          <button
            onClick={() => downloadMarkdown(data)}
            title="Download Markdown Report (.md)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>MD</span>
          </button>

          <button
            onClick={() => downloadJSON(data)}
            title="Download JSON Data (.json)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileCode className="w-3.5 h-3.5 text-amber-400" />
            <span>JSON</span>
          </button>

          <button
            onClick={() => downloadSRT(data)}
            title="Download SRT Subtitles (.srt)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileCode className="w-3.5 h-3.5 text-purple-400" />
            <span>SRT</span>
          </button>

          <button
            onClick={() => downloadVTT(data)}
            title="Download WebVTT Subtitles (.vtt)"
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 shrink-0"
          >
            <FileCode className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>VTT</span>
          </button>
        </div>
      </div>

      {/* OPTIONAL "ANALYZE WITH AI" SECTION (Shown when analysis is not yet run) */}
      {onAnalyzeAi && !data.analysis?.hookAnalysis && (
        <div className="pt-2 px-1">
          <AnalyzeAiCard
            onAnalyze={onAnalyzeAi}
            isAnalyzing={!!isAnalyzingAi}
          />
        </div>
      )}
    </div>
  );
};

