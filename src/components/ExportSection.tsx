import React, { useState, useRef, useEffect } from 'react';
import { TranscriptData } from '../types';
import {
  downloadTXT,
  downloadDOCX,
  downloadPDF,
  downloadSRT,
  downloadVTT,
  downloadMarkdown,
  downloadJSON,
  copyTranscriptToClipboard,
} from '../lib/exportUtils';
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileCode,
  Copy,
  Check,
  Share2,
  ChevronDown,
  Sparkles,
  Zap,
} from 'lucide-react';
import { FutureToolsDrawer } from './FutureToolsDrawer';

interface ExportSectionProps {
  data: TranscriptData;
}

export const ExportSection: React.FC<ExportSectionProps> = ({ data }) => {
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showMoreTools, setShowMoreTools] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyTranscript = async () => {
    const ok = await copyTranscriptToClipboard(data, 'none');
    if (ok) {
      setCopiedTranscript(true);
      setTimeout(() => setCopiedTranscript(false), 2500);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.title,
          text: `Check out transcript for "${data.title}"`,
          url: window.location.href,
        });
        return;
      } catch (err) {
        // fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const exportFormats = [
    {
      name: 'Plain Text (.txt)',
      icon: FileText,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      action: () => downloadTXT(data, 'none'),
      desc: 'Clean, raw verbatim text',
    },
    {
      name: 'Word Document (.docx)',
      icon: FileSpreadsheet,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      action: () => downloadDOCX(data, 'none'),
      desc: 'Formated .doc document',
    },
    {
      name: 'PDF Document (.pdf)',
      icon: Download,
      color: 'text-red-400 bg-red-500/10 border-red-500/20',
      action: () => downloadPDF(data, 'none'),
      desc: 'Print-ready PDF report',
    },
    {
      name: 'SRT Subtitles (.srt)',
      icon: FileCode,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      action: () => downloadSRT(data),
      desc: 'Standard video subtitles',
    },
    {
      name: 'WebVTT Subtitles (.vtt)',
      icon: FileCode,
      color: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20',
      action: () => downloadVTT(data),
      desc: 'Web-compatible captions',
    },
    {
      name: 'Markdown Report (.md)',
      icon: FileText,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      action: () => downloadMarkdown(data),
      desc: 'Structured report for Notion',
    },
    {
      name: 'JSON Raw Data (.json)',
      icon: FileCode,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      action: () => downloadJSON(data),
      desc: 'Full API response payload',
    },
  ];

  return (
    <div className="bg-[#0b0b10] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-6 text-white shadow-2xl">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-400 block">
            Export & Downloads
          </span>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
            Export Center & Action Suite
          </h2>
        </div>

        {/* Action Group: Download Dropdown & Share */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Main Download Dropdown Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="min-h-[42px] px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-900/40 transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD ▼</span>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-[#12121a] border border-white/20 shadow-2xl p-2 z-50 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40 border-b border-white/10 mb-1">
                  Choose Export Format
                </div>
                {exportFormats.map((fmt, idx) => {
                  const Icon = fmt.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        fmt.action();
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-white/90 hover:bg-white/10 transition flex items-center gap-2.5"
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-white text-xs">{fmt.name}</div>
                        <div className="text-[10px] text-white/40">{fmt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Copy Transcript Button */}
          <button
            onClick={handleCopyTranscript}
            className="min-h-[42px] px-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5"
          >
            {copiedTranscript ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-violet-400" />}
            <span>{copiedTranscript ? 'Copied' : 'Copy Text'}</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="min-h-[42px] px-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-fuchsia-400" />}
            <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Grid of Compact Export Format Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {exportFormats.map((fmt, idx) => {
          const Icon = fmt.icon;
          return (
            <button
              key={idx}
              onClick={fmt.action}
              className="p-3.5 rounded-xl bg-[#12121a] border border-white/10 hover:border-violet-500/40 transition text-left flex items-start gap-3 group"
            >
              <div className={`p-2.5 rounded-xl border ${fmt.color} shrink-0 group-hover:scale-105 transition`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-violet-300 transition">
                  {fmt.name}
                </div>
                <div className="text-[11px] text-white/50 mt-0.5">{fmt.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable "More" Advanced Tools Section */}
      <div className="pt-2 border-t border-white/10">
        <button
          onClick={() => setShowMoreTools(!showMoreTools)}
          className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/70"
        >
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>More Tools & AI Repurposing Suite</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showMoreTools ? 'rotate-180' : ''}`} />
        </button>

        {showMoreTools && (
          <div className="mt-4 animate-in fade-in duration-150">
            <FutureToolsDrawer data={data} />
          </div>
        )}
      </div>
    </div>
  );
};
