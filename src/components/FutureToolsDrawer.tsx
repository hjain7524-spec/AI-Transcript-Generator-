import React, { useState } from 'react';
import { TranscriptData } from '../types';
import {
  Sparkles,
  Zap,
  MessageSquare,
  Globe,
  Youtube,
  Tv,
  Podcast,
  Users,
  Send,
  Loader2,
  ChevronDown,
  ChevronUp,
  Flame,
  CheckCircle2,
} from 'lucide-react';

interface FutureToolsDrawerProps {
  data: TranscriptData;
}

export const FutureToolsDrawer: React.FC<FutureToolsDrawerProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'chat' | 'translate' | 'platforms'>('analysis');
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ q: string; a: string }>>([]);
  const [isAsking, setIsAsking] = useState(false);
  
  const [targetLang, setTargetLang] = useState('English');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // Chat with transcript
  const handleSendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim() || isAsking) return;

    const q = chatQuestion.trim();
    setChatQuestion('');
    setIsAsking(true);

    try {
      const res = await fetch('/api/transcript-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcriptText: data.verbatimText, question: q }),
      });
      const json = await res.json();
      const answer = json.answer || 'No response returned.';
      setChatHistory((prev) => [...prev, { q, a: answer }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { q, a: 'Failed to connect to AI assistant. Please try again.' },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  // Translate Transcript
  const handleTranslate = async () => {
    setIsTranslating(true);
    setTranslatedText('');
    try {
      const res = await fetch('/api/transcript-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcriptText: data.verbatimText,
          question: `Translate this exact verbatim transcript into ${targetLang}. Preserve filler words and emotion tags where applicable.`,
        }),
      });
      const json = await res.json();
      setTranslatedText(json.answer || 'Translation complete.');
    } catch (err) {
      setTranslatedText('Failed to translate transcript.');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="bg-[#0d0d12]/90 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl my-6 transition overflow-hidden">
      {/* Drawer Header */}
      <div className="p-4 sm:p-5 border-b border-white/10 bg-[#050508]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-300 border border-violet-500/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              AI Content Studio & Expansion Tools
            </h3>
            <p className="text-[11px] text-white/40 uppercase tracking-wider font-mono">
              Hook Detection • Chat AI • Translation Suite
            </p>
          </div>
        </div>

        {/* Tab Buttons with touch horizontal scrolling */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto touch-scroll no-scrollbar w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'analysis'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-fuchsia-500" />
            <span>Hook Analysis</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
            <span>Chat AI</span>
          </button>

          <button
            onClick={() => setActiveTab('translate')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'translate'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-cyan-500" />
            <span>Translate</span>
          </button>

          <button
            onClick={() => setActiveTab('platforms')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'platforms'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Suite</span>
          </button>
        </div>
      </div>

      {/* TAB 1: VIRAL ANALYSIS & HOOK DETECTION */}
      {activeTab === 'analysis' && (
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hook Detection */}
            <div className="p-4 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-fuchsia-300 mb-2 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-fuchsia-400" />
                Detected Opening Hook (0-5s)
              </h4>
              <p className="text-sm font-medium text-white/90 italic">
                "{data.analysis?.hook || data.verbatimText.substring(0, 90) + '...'}"
              </p>
            </div>

            {/* Sentiment & Tone */}
            <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/20">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-400" />
                Audio Sentiment & Energy
              </h4>
              <p className="text-sm font-semibold text-white/90">
                {data.analysis?.sentiment || 'Energetic & Informative'}
              </p>
            </div>
          </div>

          {/* Key Takeaways */}
          {data.analysis?.keyTakeaways && data.analysis.keyTakeaways.length > 0 && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-3">
                Key Bullet Summary
              </h4>
              <ul className="space-y-2">
                {data.analysis.keyTakeaways.map((point, i) => (
                  <li key={i} className="text-xs sm:text-sm text-white/80 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CHAT WITH TRANSCRIPT */}
      {activeTab === 'chat' && (
        <div className="p-5 space-y-4">
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {chatHistory.length === 0 ? (
              <p className="text-xs text-white/40 italic text-center py-6 font-mono">
                Ask any question about this reel transcript (e.g. "What was hack #2?", "List all filler words used")
              </p>
            ) : (
              chatHistory.map((item, idx) => (
                <div key={idx} className="space-y-1.5 text-xs sm:text-sm">
                  <div className="p-3 rounded-xl bg-violet-500/20 text-violet-200 border border-violet-500/30 font-medium">
                    Q: {item.q}
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 text-white/90 border border-white/10">
                    {item.a}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendQuestion} className="flex gap-2">
            <input
              type="text"
              value={chatQuestion}
              onChange={(e) => setChatQuestion(e.target.value)}
              placeholder="Ask AI about this video transcript..."
              className="flex-1 px-4 py-3 rounded-xl text-xs sm:text-sm bg-[#050508] border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50"
            />
            <button
              type="submit"
              disabled={!chatQuestion.trim() || isAsking}
              className="px-5 py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-white/90 transition disabled:opacity-40 flex items-center gap-1.5"
            >
              {isAsking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Ask</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: TRANSLATE */}
      {activeTab === 'translate' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-white/60 uppercase tracking-wider">
              Target Language:
            </span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#050508] text-white border border-white/10 focus:outline-none focus:border-violet-500"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Spanish">Spanish (Español)</option>
              <option value="French">French (Français)</option>
              <option value="German">German (Deutsch)</option>
              <option value="Punjabi">Punjabi (ਪੰਜਾਬੀ)</option>
            </select>
            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="px-5 py-2 rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 text-xs font-bold uppercase tracking-wider transition flex items-center gap-2 disabled:opacity-40"
            >
              {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              <span>Translate Now</span>
            </button>
          </div>

          {translatedText && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-sm leading-relaxed text-white/90">
              <h5 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-2">
                Translated Transcript ({targetLang}):
              </h5>
              <p className="whitespace-pre-wrap">{translatedText}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EXPANSION SUITE ARCHITECTURE */}
      {activeTab === 'platforms' && (
        <div className="p-5 space-y-3">
          <p className="text-xs text-white/50 font-mono">
            AI Reel Transcriber architecture is modularly designed for expansion across all video platforms & AI features:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
              <Youtube className="w-4 h-4 text-red-400" />
              <span className="text-xs font-semibold text-white/80">YouTube Shorts</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
              <Tv className="w-4 h-4 text-fuchsia-400" />
              <span className="text-xs font-semibold text-white/80">TikTok Videos</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
              <Podcast className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-semibold text-white/80">Podcasts</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-white/80">Speaker ID</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
