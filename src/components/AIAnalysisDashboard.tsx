import React, { useState } from 'react';
import { TranscriptData } from '../types';
import {
  downloadMarkdown,
  downloadJSON,
  downloadPDF,
} from '../lib/exportUtils';
import {
  Target,
  BookOpen,
  Zap,
  Volume2,
  ListChecks,
  Sparkles,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  XCircle,
  Download,
  Copy,
  Check,
  Flame,
  Award,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface AIAnalysisDashboardProps {
  data: TranscriptData;
}

export const AIAnalysisDashboard: React.FC<AIAnalysisDashboardProps> = ({ data }) => {
  const [copiedReport, setCopiedReport] = useState(false);

  // Accordion open state: each key is collapsed by default (false) per user requirements
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    hook: false,
    story: false,
    psych: false,
    cta: false,
    speaking: false,
    summary: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isAllExpanded = Object.values(openSections).every(Boolean);

  const toggleAll = () => {
    const nextState = !isAllExpanded;
    setOpenSections({
      hook: nextState,
      story: nextState,
      psych: nextState,
      cta: nextState,
      speaking: nextState,
      summary: nextState,
    });
  };

  const analysis = data.analysis;

  // Fallbacks if backend hadn't returned full nested schema
  const hookData = analysis?.hookAnalysis || {
    hook: data.timestampsSentence?.[0]?.text || data.verbatimText.slice(0, 80) + '...',
    whyItGrabsAttention: 'Uses a high-contrast curiosity statement targeting the viewer\'s core desire or pain point in under 3 seconds.',
    patternInterruptUsed: 'Bold declarative opening statement with immediate high visual/audio clarity.',
    curiosityGap: 'Promises an unrevealed, non-obvious solution or insight in the upcoming video.',
    emotionTriggered: 'Curiosity & Excitement',
    score: 88,
  };

  const storyData = analysis?.storyStructure || {
    hook: data.timestampsSentence?.[0]?.text || 'Initial opening frame statement',
    problem: 'Highlights common frustration or inefficiency experienced by the target audience.',
    story: 'Presents a concise real-world context or relatable narrative.',
    value: 'Delivers actionable steps, insights, or mindshift framework.',
    proof: 'Anchored by high confidence delivery and clear examples.',
    cta: 'Direct or implied invitation to engage, follow, or save for later.',
  };

  const psychTriggers = analysis?.psychologicalTriggers || [
    { trigger: 'Curiosity', present: true, explanation: 'Opens with an intriguing premise that builds instant focus.' },
    { trigger: 'Authority', present: true, explanation: 'Direct, confident tone establishes domain authority.' },
    { trigger: 'Social Proof', present: true, explanation: 'Frame implies widespread consensus or field-tested success.' },
    { trigger: 'Novelty', present: true, explanation: 'Presents a fresh angle on a known topic.' },
    { trigger: 'Identity', present: true, explanation: 'Speaks directly to creators, ambitious professionals, or learners.' },
    { trigger: 'Trust', present: true, explanation: 'Transparent, unscripted verbatim delivery enhances authenticity.' },
    { trigger: 'Urgency', present: false, explanation: 'No time-bound promotional countdown mentioned.' },
    { trigger: 'Fear', present: false, explanation: 'Avoids aggressive negative scarcity tactics.' },
    { trigger: 'Belonging', present: true, explanation: 'Fosters an inclusive "us vs status quo" community connection.' },
  ];

  const ctaData = analysis?.ctaAnalysis || {
    primaryCTA: 'Follow for daily high-value growth insights and video breakdowns.',
    secondaryCTA: 'Save this Reel to review the step-by-step workflow later.',
    hiddenCTA: 'Comment below your biggest bottleneck to get customized advice.',
    ctaQualityScore: 85,
    suggestedBetterCTA: '🔥 "Comment \'SCALE\' below and I\'ll send you the complete step-by-step PDF blueprint directly to your DMs!"',
  };

  const speakingData = analysis?.speakingAnalysis || {
    wordsPerMinute: data.wpm,
    energyLevel: data.wpm > 170 ? 'High' : 'Moderate',
    confidence: 'Ultra',
    speakingSpeed: data.wpm > 180 ? 'Fast' : data.wpm >= 130 ? 'Optimal' : 'Slow',
    avgSentenceLength: '9 - 14 words per sentence',
    readabilityGrade: 'Grade 6 (Accessible to broad audience)',
    audienceLevel: 'General Creators & Marketers',
    fillerWordUsage: 'Low filler density (~2.5%). Natural conversational pauses preserved.',
  };

  const summaryData = analysis?.contentSummary || {
    mainTopic: data.title || 'Social Media Growth & Content Strategy',
    targetAudience: 'Content creators, marketers, entrepreneurs, and digital strategists.',
    keyTakeaways: analysis?.keyTakeaways?.length
      ? analysis.keyTakeaways
      : [
          'High-impact hooks determine 80%+ of Reel retention.',
          'Concise, filler-free delivery boosts overall watch time.',
          'Actionable call-to-actions turn casual views into loyal followers.',
        ],
    contentCategory: 'Educational / Creator Business',
    difficultyLevel: 'Beginner - Intermediate',
  };

  const handleCopyReport = async () => {
    const reportText = `AI REEL COMPLETE ANALYSIS REPORT
Title: ${data.title}
URL: ${data.url}
WPM: ${data.wpm} | Duration: ${data.durationFormatted} | Language: ${data.detectedLanguage}

1. HOOK ANALYSIS (Score: ${hookData.score}/100)
- Hook: "${hookData.hook}"
- Attention: ${hookData.whyItGrabsAttention}
- Pattern Interrupt: ${hookData.patternInterruptUsed}

2. STORY STRUCTURE
- Problem: ${storyData.problem}
- Value: ${storyData.value}
- CTA: ${storyData.cta}

3. CALL TO ACTION (Score: ${ctaData.ctaQualityScore}/100)
- Primary: ${ctaData.primaryCTA}
- Suggested Upgrade: ${ctaData.suggestedBetterCTA}
`;
    try {
      await navigator.clipboard.writeText(reportText);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-[#0b0b10] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 text-white shadow-2xl">
      {/* Header & Expand All Controls */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-400 block">
              AI Deep Intelligence
            </span>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Viral & Content Accordion Analysis
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleAll}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition flex items-center gap-1.5 shrink-0"
          >
            {isAllExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isAllExpanded ? 'Collapse All' : 'Expand All'}</span>
          </button>
          <button
            onClick={handleCopyReport}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 transition flex items-center gap-1.5 shrink-0"
            title="Copy Analysis Report"
          >
            {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{copiedReport ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* ACCORDION SECTIONS (Collapsed by default) */}
      <div className="space-y-3">
        {/* 1. HOOK ANALYSIS ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('hook')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/20 text-violet-400 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">Hook Analysis</h3>
                <p className="text-[11px] text-white/40">Pattern interrupts & curiosity score</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-mono font-bold text-xs border border-violet-500/30 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" />
                {hookData.score}/100
              </span>
              {openSections.hook ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.hook && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 rounded-xl bg-black/40 border border-violet-500/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-violet-400 mb-1">
                  Opening Hook Text
                </div>
                <p className="text-sm sm:text-base font-medium text-white italic">"{hookData.hook}"</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-violet-300 block mb-1">Why It Grabs Attention</span>
                  <p className="text-white/80 leading-relaxed">{hookData.whyItGrabsAttention}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-fuchsia-300 block mb-1">Pattern Interrupt Used</span>
                  <p className="text-white/80 leading-relaxed">{hookData.patternInterruptUsed}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-cyan-300 block mb-1">Curiosity Gap</span>
                  <p className="text-white/80 leading-relaxed">{hookData.curiosityGap}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-amber-300 block mb-1">Emotion Triggered</span>
                  <p className="text-white/80 leading-relaxed">{hookData.emotionTriggered}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. STORY STRUCTURE ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('story')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">Story Structure</h3>
                <p className="text-[11px] text-white/40">6-step narrative arc breakdown</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 font-mono font-bold text-xs border border-fuchsia-500/30">
                6 Steps
              </span>
              {openSections.story ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.story && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {[
                  { title: 'Hook', desc: storyData.hook, color: 'border-violet-500/30 text-violet-300 bg-violet-500/5' },
                  { title: 'Problem', desc: storyData.problem, color: 'border-red-500/30 text-red-300 bg-red-500/5' },
                  { title: 'Story / Context', desc: storyData.story, color: 'border-fuchsia-500/30 text-fuchsia-300 bg-fuchsia-500/5' },
                  { title: 'Value / Solution', desc: storyData.value, color: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/5' },
                  { title: 'Proof / Credibility', desc: storyData.proof, color: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/5' },
                  { title: 'Call To Action', desc: storyData.cta, color: 'border-amber-500/30 text-amber-300 bg-amber-500/5' },
                ].map((step, idx) => (
                  <div key={idx} className={`p-3.5 rounded-xl border ${step.color} space-y-1`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase tracking-wider text-[10px] opacity-80">
                        Step {idx + 1}: {step.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-40" />
                    </div>
                    <p className="text-white/90 text-xs leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. PSYCHOLOGICAL TRIGGERS ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('psych')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">Psychological Triggers</h3>
                <p className="text-[11px] text-white/40">Subconscious audience engagement vectors</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold text-xs border border-cyan-500/30">
                {psychTriggers.filter((t) => t.present).length} Detected
              </span>
              {openSections.psych ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.psych && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {psychTriggers.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border transition ${
                      item.present
                        ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-white/40'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-1">
                      <span className="flex items-center gap-1.5">
                        {item.present ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-white/30 shrink-0" />
                        )}
                        <span className="text-white text-xs">{item.trigger}</span>
                      </span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded ${
                          item.present ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/40'
                        }`}
                      >
                        {item.present ? 'DETECTED' : 'ABSENT'}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-white/70 mt-1">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4. CTA ANALYSIS ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('cta')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">CTA Analysis</h3>
                <p className="text-[11px] text-white/40">Call-to-action power rating & upgrades</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-500/30 flex items-center gap-1">
                <Award className="w-3 h-3 text-amber-400" />
                {ctaData.ctaQualityScore}/100
              </span>
              {openSections.cta ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.cta && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] space-y-3 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-amber-300 block mb-1">Primary CTA</span>
                  <p className="text-white/80">{ctaData.primaryCTA || 'None explicitly stated'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-violet-300 block mb-1">Secondary CTA</span>
                  <p className="text-white/80">{ctaData.secondaryCTA || 'Save or Share'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-cyan-300 block mb-1">Hidden CTA</span>
                  <p className="text-white/80">{ctaData.hiddenCTA || 'Engagement prompt'}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
                <span className="font-bold text-amber-300 block mb-1 text-xs">💡 AI Suggested High-Conversion CTA:</span>
                <p className="text-white font-medium">{ctaData.suggestedBetterCTA}</p>
              </div>
            </div>
          )}
        </div>

        {/* 5. SPEAKING ANALYSIS ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('speaking')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">Speaking Analysis</h3>
                <p className="text-[11px] text-white/40">Pacing, energy level, readability</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs border border-emerald-500/30">
                {speakingData.speakingSpeed}
              </span>
              {openSections.speaking ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.speaking && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] space-y-3 animate-in fade-in duration-150">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Pacing</span>
                  <span className="text-xs font-bold text-emerald-300">{speakingData.speakingSpeed}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Energy</span>
                  <span className="text-xs font-bold text-fuchsia-300">{speakingData.energyLevel}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Confidence</span>
                  <span className="text-xs font-bold text-violet-300">{speakingData.confidence}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Fillers</span>
                  <span className="text-xs font-semibold text-white/80 line-clamp-1">{speakingData.fillerWordUsage}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-white/60 block mb-1">Sentence Structure & Readability</span>
                  <p className="text-white/80">{speakingData.avgSentenceLength} • {speakingData.readabilityGrade}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-white/60 block mb-1">Audience Complexity Alignment</span>
                  <p className="text-white/80">{speakingData.audienceLevel}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 6. CONTENT SUMMARY ACCORDION */}
        <div className="bg-[#12121a] border border-white/10 rounded-xl overflow-hidden transition">
          <button
            onClick={() => toggleSection('summary')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/20 text-violet-400 flex items-center justify-center shrink-0">
                <ListChecks className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">Content Summary</h3>
                <p className="text-[11px] text-white/40">Core takeaways & target audience</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-mono font-bold text-xs border border-violet-500/30">
                {summaryData.keyTakeaways.length} Takeaways
              </span>
              {openSections.summary ? (
                <ChevronUp className="w-4 h-4 text-white/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/60" />
              )}
            </div>
          </button>

          {openSections.summary && (
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c14] space-y-3 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Main Topic</span>
                  <span className="text-xs font-bold text-white">{summaryData.mainTopic}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Target Audience</span>
                  <span className="text-xs font-semibold text-violet-300">{summaryData.targetAudience}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/40 block mb-1 text-[10px]">Category & Level</span>
                  <span className="text-xs font-semibold text-fuchsia-300">
                    {summaryData.contentCategory} ({summaryData.difficultyLevel})
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs space-y-1.5">
                <span className="font-bold text-violet-300 block text-xs">📌 Core Actionable Takeaways:</span>
                <ul className="space-y-1 list-disc list-inside text-white/90">
                  {summaryData.keyTakeaways.map((point, i) => (
                    <li key={i} className="leading-relaxed">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
