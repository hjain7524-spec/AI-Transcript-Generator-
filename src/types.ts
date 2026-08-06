export type SuiteTool = 'insta-transcriber' | 'yt-transcriber' | 'yt-mp3' | 'reel-mp3';

export type ViewingMode = 'none' | '5sec' | 'sentence';

export type ProcessingStep = 'idle' | 'downloading' | 'extracting' | 'transcribing' | 'formatting' | 'complete';

export interface TimestampItem {
  time: string;
  text: string;
  speaker?: string;
}

export interface SentenceSegment {
  id: string;
  startTime: string;
  endTime: string;
  text: string;
  speaker?: string;
  emotion?: string;
}

export interface HookAnalysisData {
  hook: string;
  whyItGrabsAttention: string;
  patternInterruptUsed: string;
  curiosityGap: string;
  emotionTriggered: string;
  score: number; // 1-100
}

export interface StoryStructureData {
  hook: string;
  problem: string;
  story: string;
  value: string;
  proof: string;
  cta: string;
}

export interface PsychologicalTriggerItem {
  trigger: 'Curiosity' | 'Fear' | 'Social Proof' | 'Authority' | 'Identity' | 'Trust' | 'Novelty' | 'Urgency' | 'Belonging' | string;
  present: boolean;
  explanation: string;
}

export interface CTAAnalysisData {
  primaryCTA: string;
  secondaryCTA: string;
  hiddenCTA: string;
  ctaQualityScore: number; // 1-100
  suggestedBetterCTA: string;
}

export interface SpeakingAnalysisData {
  wordsPerMinute: number;
  energyLevel: 'High' | 'Moderate' | 'Calm' | string;
  confidence: 'High' | 'Ultra' | 'Moderate' | string;
  speakingSpeed: 'Fast' | 'Optimal' | 'Slow' | string;
  avgSentenceLength: string;
  readabilityGrade: string;
  audienceLevel: string;
  fillerWordUsage: string;
}

export interface ContentSummaryData {
  mainTopic: string;
  targetAudience: string;
  keyTakeaways: string[];
  contentCategory: string;
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced' | string;
}

export interface AIContentAnalysis {
  hookAnalysis?: HookAnalysisData;
  storyStructure?: StoryStructureData;
  psychologicalTriggers?: PsychologicalTriggerItem[];
  ctaAnalysis?: CTAAnalysisData;
  speakingAnalysis?: SpeakingAnalysisData;
  contentSummary?: ContentSummaryData;
  
  // Legacy or quick fallbacks
  hook?: string;
  keyTakeaways?: string[];
  viralHooks?: string[];
  sentiment?: string;
  suggestedCaptions?: string[];
}

export interface TranscriptStatsData {
  durationFormatted: string;
  durationSeconds: number;
  detectedLanguage: string;
  wordCount: number;
  characterCount: number;
  wpm: number;
  estimatedReadingTime: string;
  sentenceCount: number;
  paragraphCount: number;
}

export interface TranscriptData {
  id: string;
  url: string;
  title: string;
  channelName?: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  durationFormatted: string;
  detectedLanguage: string;
  wordCount: number;
  characterCount?: number;
  wpm: number;
  estimatedReadingTime?: string;
  sentenceCount?: number;
  paragraphCount?: number;
  verbatimText: string;
  timestamps5s: TimestampItem[];
  timestampsSentence: SentenceSegment[];
  analysis?: AIContentAnalysis;
  createdAt: string;
  toolType?: SuiteTool;
}

export interface AudioExtractionResult {
  id: string;
  toolType: 'yt-mp3' | 'reel-mp3';
  url: string;
  title: string;
  channelName?: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  durationFormatted: string;
  audioQuality: string; // e.g. "320 kbps / High Definition"
  fileSizeBytes: number;
  fileSizeFormatted: string; // e.g. "4.8 MB"
  downloadUrl?: string;
  audioBase64?: string;
  createdAt: string;
}

export interface ErrorState {
  hasError: boolean;
  title: string;
  message: string;
  code?: string;
  retryable: boolean;
  canUploadDirectly?: boolean;
}


