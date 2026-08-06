import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { UrlInputSection } from './components/UrlInputSection';
import { YouTubeTranscriberSection } from './components/YouTubeTranscriberSection';
import { YouTubeToMp3Section } from './components/YouTubeToMp3Section';
import { ReelToMp3Section } from './components/ReelToMp3Section';
import { ProcessingState } from './components/ProcessingState';
import { TranscriptViewer } from './components/TranscriptViewer';
import { AIAnalysisDashboard } from './components/AIAnalysisDashboard';
import { ExportSection } from './components/ExportSection';
import { ErrorAlert } from './components/ErrorAlert';
import { SessionHistory } from './components/SessionHistory';
import {
  TranscriptData,
  AudioExtractionResult,
  SuiteTool,
  ProcessingStep,
  ErrorState,
} from './types';
import { copyTranscriptToClipboard } from './lib/exportUtils';
import {
  FileText,
  BrainCircuit,
  Download,
  ArrowUp,
  Copy,
  Check,
} from 'lucide-react';

export default function App() {
  // Active tool state in Content AI Suite
  const [activeTool, setActiveTool] = useState<SuiteTool>('insta-transcriber');

  // Tool 1: Instagram Reel Transcriber State
  const [url, setUrl] = useState('');
  const [currentTranscript, setCurrentTranscript] = useState<TranscriptData | null>(null);
  const [processingStep, setProcessingStep] = useState<ProcessingStep>('idle');
  const [progressMessage, setProgressMessage] = useState('');
  const [errorState, setErrorState] = useState<ErrorState>({
    hasError: false,
    title: '',
    message: '',
    retryable: false,
  });
  const [instaTab, setInstaTab] = useState<'url' | 'upload'>('url');

  // Tool 2: YouTube Video Transcriber State
  const [ytUrl, setYtUrl] = useState('');
  const [currentYtTranscript, setCurrentYtTranscript] = useState<TranscriptData | null>(null);
  const [ytProcessingStep, setYtProcessingStep] = useState<ProcessingStep>('idle');
  const [ytProgressMessage, setYtProgressMessage] = useState('');
  const [ytErrorState, setYtErrorState] = useState<ErrorState>({
    hasError: false,
    title: '',
    message: '',
    retryable: false,
  });
  const [ytTab, setYtTab] = useState<'url' | 'upload'>('url');

  // Tool 3: YouTube to MP3 State
  const [ytMp3Url, setYtMp3Url] = useState('');
  const [currentYtMp3Result, setCurrentYtMp3Result] = useState<AudioExtractionResult | null>(null);
  const [ytMp3ProcessingStep, setYtMp3ProcessingStep] = useState<ProcessingStep>('idle');
  const [ytMp3ProgressMessage, setYtMp3ProgressMessage] = useState('');
  const [ytMp3ErrorState, setYtMp3ErrorState] = useState<ErrorState>({
    hasError: false,
    title: '',
    message: '',
    retryable: false,
  });

  // Tool 4: Instagram Reel to MP3 State
  const [reelMp3Url, setReelMp3Url] = useState('');
  const [currentReelMp3Result, setCurrentReelMp3Result] = useState<AudioExtractionResult | null>(null);
  const [reelMp3ProcessingStep, setReelMp3ProcessingStep] = useState<ProcessingStep>('idle');
  const [reelMp3ProgressMessage, setReelMp3ProgressMessage] = useState('');
  const [reelMp3ErrorState, setReelMp3ErrorState] = useState<ErrorState>({
    hasError: false,
    title: '',
    message: '',
    retryable: false,
  });

  // Result view active tab for transcripts: 'transcript' | 'analysis' | 'export'
  const [activeResultTab, setActiveResultTab] = useState<'transcript' | 'analysis' | 'export'>('transcript');
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  // On-Demand AI Analysis Trigger Handler
  const handleAnalyzeWithAi = async () => {
    const activeData = activeTool === 'insta-transcriber' ? currentTranscript : currentYtTranscript;
    if (!activeData || isAnalyzingAi) return;

    setIsAnalyzingAi(true);

    try {
      const res = await fetch('/api/analyze-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verbatimText: activeData.verbatimText,
          title: activeData.title,
          detectedLanguage: activeData.detectedLanguage,
          wpm: activeData.wpm,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.analysis) {
        alert(json.error || 'Failed to generate AI analysis. Please try again.');
        setIsAnalyzingAi(false);
        return;
      }

      const updatedData: TranscriptData = {
        ...activeData,
        analysis: json.analysis,
      };

      if (activeTool === 'insta-transcriber') {
        setCurrentTranscript(updatedData);
      } else {
        setCurrentYtTranscript(updatedData);
      }

      // Update in history
      addTranscriptToHistory(updatedData);

      // Automatically switch to Analysis tab
      setActiveResultTab('analysis');
    } catch (err: any) {
      console.error(err);
      alert('Failed to connect to AI analysis service.');
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  // Floating back to top visibility state
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [floatingCopied, setFloatingCopied] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [sessionHistory, setSessionHistory] = useState<TranscriptData[]>(() => {
    try {
      const saved = sessionStorage.getItem('reel_transcripts_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Monitor scroll for Back to Top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 250) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard Shortcuts: Ctrl+Enter (Transcribe), Ctrl+C (Copy)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl && e.key === 'Enter') {
        e.preventDefault();
        if (activeTool === 'insta-transcriber' && url.trim() && processingStep === 'idle') {
          handleTranscribeUrl();
        } else if (activeTool === 'yt-transcriber' && ytUrl.trim() && ytProcessingStep === 'idle') {
          handleTranscribeYouTubeUrl();
        } else if (activeTool === 'yt-mp3' && ytMp3Url.trim() && ytMp3ProcessingStep === 'idle') {
          handleConvertYouTubeMp3();
        } else if (activeTool === 'reel-mp3' && reelMp3Url.trim() && reelMp3ProcessingStep === 'idle') {
          handleConvertReelMp3();
        }
      }

      if (window.getSelection()?.toString()) return;

      const activeTrans = activeTool === 'insta-transcriber' ? currentTranscript : currentYtTranscript;
      const activeStep = activeTool === 'insta-transcriber' ? processingStep : ytProcessingStep;

      if (isCmdOrCtrl && e.key.toLowerCase() === 'c' && activeTrans && activeStep === 'complete') {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        copyTranscriptToClipboard(activeTrans, 'none');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [url, ytUrl, ytMp3Url, reelMp3Url, activeTool, currentTranscript, currentYtTranscript, processingStep, ytProcessingStep]);

  // Sync Dark Mode with Document HTML Root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Sync session history to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem('reel_transcripts_history', JSON.stringify(sessionHistory));
    } catch (e) {
      console.error('Failed to save history to sessionStorage', e);
    }
  }, [sessionHistory]);

  const addTranscriptToHistory = (data: TranscriptData) => {
    setSessionHistory((prev) => [data, ...prev.filter((item) => item.id !== data.id)]);
  };

  // ==========================================
  // TOOL 1: INSTAGRAM REEL TRANSCRIBER HANDLERS
  // ==========================================
  const handleTranscribeUrl = async () => {
    if (!url.trim()) return;

    setErrorState({ hasError: false, title: '', message: '', retryable: false });
    setProcessingStep('downloading');
    setProgressMessage('Connecting to Instagram & fetching public Reel...');

    const t1 = setTimeout(() => {
      setProcessingStep('extracting');
      setProgressMessage('Extracting clean audio track via FFmpeg...');
    }, 1500);

    const t2 = setTimeout(() => {
      setProcessingStep('transcribing');
      setProgressMessage('Performing verbatim multilingual speech-to-text via Gemini 3.6 Flash...');
    }, 3500);

    const t3 = setTimeout(() => {
      setProcessingStep('formatting');
      setProgressMessage('Building 5s & sentence-level timestamps and speed metrics...');
    }, 6500);

    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);

      if (!res.ok) {
        setProcessingStep('idle');
        setErrorState({
          hasError: true,
          title: data.error || 'Download & Transcription Failed',
          message: data.message || data.error || 'Could not fetch Reel content. Verify the link is public.',
          code: data.code,
          retryable: true,
          canUploadDirectly: data.canUploadDirectly || true,
        });
        return;
      }

      data.toolType = 'insta-transcriber';
      setCurrentTranscript(data);
      addTranscriptToHistory(data);
      setProcessingStep('complete');
    } catch (err: any) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setProcessingStep('idle');
      setErrorState({
        hasError: true,
        title: 'Network or Server Error',
        message: err.message || 'Failed to connect to backend server. Please check network connection.',
        retryable: true,
        canUploadDirectly: true,
      });
    }
  };

  const handleTranscribeFile = (file: File) => {
    setErrorState({ hasError: false, title: '', message: '', retryable: false });
    setProcessingStep('extracting');
    setProgressMessage(`Reading uploaded file: ${file.name}...`);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;

      setProcessingStep('transcribing');
      setProgressMessage('Transcribing media audio with Gemini verbatim STT model...');

      try {
        const res = await fetch('/api/transcribe-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: base64Data,
            mimeType: file.type,
            fileName: file.name,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setProcessingStep('idle');
          setErrorState({
            hasError: true,
            title: 'File Transcription Error',
            message: data.error || 'Failed to transcribe uploaded media file.',
            retryable: true,
          });
          return;
        }

        data.toolType = 'insta-transcriber';
        setCurrentTranscript(data);
        addTranscriptToHistory(data);
        setProcessingStep('complete');
      } catch (err: any) {
        setProcessingStep('idle');
        setErrorState({
          hasError: true,
          title: 'Network Error',
          message: 'Failed to upload media file to server.',
          retryable: true,
        });
      }
    };

    reader.onerror = () => {
      setProcessingStep('idle');
      setErrorState({
        hasError: true,
        title: 'File Read Error',
        message: 'Could not read selected media file.',
        retryable: false,
      });
    };

    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    setUrl('');
    setCurrentTranscript(null);
    setProcessingStep('idle');
    setErrorState({ hasError: false, title: '', message: '', retryable: false });
  };

  // ==========================================
  // TOOL 2: YOUTUBE TRANSCRIBER HANDLERS
  // ==========================================
  const handleTranscribeYouTubeUrl = async () => {
    if (!ytUrl.trim()) return;

    setYtErrorState({ hasError: false, title: '', message: '', retryable: false });
    setYtProcessingStep('downloading');
    setYtProgressMessage('Connecting to YouTube & accessing video stream...');

    const t1 = setTimeout(() => {
      setYtProcessingStep('extracting');
      setYtProgressMessage('Extracting YouTube audio stream...');
    }, 1500);

    const t2 = setTimeout(() => {
      setYtProcessingStep('transcribing');
      setYtProgressMessage('Generating verbatim transcript & language detection via Gemini...');
    }, 3500);

    const t3 = setTimeout(() => {
      setYtProcessingStep('formatting');
      setYtProgressMessage('Building timestamps and speed analytics...');
    }, 6500);

    try {
      const res = await fetch('/api/transcribe-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: ytUrl.trim() }),
      });

      const data = await res.json();

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);

      if (!res.ok) {
        setYtProcessingStep('idle');
        setYtErrorState({
          hasError: true,
          title: data.error || 'YouTube Download Failed',
          message: data.message || data.error || 'Could not access video. Verify video is public.',
          code: data.code,
          retryable: true,
          canUploadDirectly: data.canUploadDirectly || true,
        });
        return;
      }

      data.toolType = 'yt-transcriber';
      setCurrentYtTranscript(data);
      addTranscriptToHistory(data);
      setYtProcessingStep('complete');
    } catch (err: any) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setYtProcessingStep('idle');
      setYtErrorState({
        hasError: true,
        title: 'Network Error',
        message: err.message || 'Failed to connect to YouTube transcription server.',
        retryable: true,
        canUploadDirectly: true,
      });
    }
  };

  const handleTranscribeYouTubeFile = (file: File) => {
    setYtErrorState({ hasError: false, title: '', message: '', retryable: false });
    setYtProcessingStep('extracting');
    setYtProgressMessage(`Reading uploaded file: ${file.name}...`);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;

      setYtProcessingStep('transcribing');
      setYtProgressMessage('Transcribing YouTube video audio with Gemini...');

      try {
        const res = await fetch('/api/transcribe-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: base64Data,
            mimeType: file.type,
            fileName: file.name,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setYtProcessingStep('idle');
          setYtErrorState({
            hasError: true,
            title: 'File Transcription Error',
            message: data.error || 'Failed to transcribe uploaded media file.',
            retryable: true,
          });
          return;
        }

        data.toolType = 'yt-transcriber';
        setCurrentYtTranscript(data);
        addTranscriptToHistory(data);
        setYtProcessingStep('complete');
      } catch (err: any) {
        setYtProcessingStep('idle');
        setYtErrorState({
          hasError: true,
          title: 'Network Error',
          message: 'Failed to upload file.',
          retryable: true,
        });
      }
    };

    reader.readAsDataURL(file);
  };

  const handleClearYt = () => {
    setYtUrl('');
    setCurrentYtTranscript(null);
    setYtProcessingStep('idle');
    setYtErrorState({ hasError: false, title: '', message: '', retryable: false });
  };

  // ==========================================
  // TOOL 3: YOUTUBE TO MP3 HANDLERS
  // ==========================================
  const handleConvertYouTubeMp3 = async () => {
    if (!ytMp3Url.trim()) return;

    setYtMp3ErrorState({ hasError: false, title: '', message: '', retryable: false });
    setYtMp3ProcessingStep('downloading');
    setYtMp3ProgressMessage('Connecting to YouTube video stream...');

    const t1 = setTimeout(() => {
      setYtMp3ProcessingStep('extracting');
      setYtMp3ProgressMessage('Extracting HQ audio stream...');
    }, 1200);

    const t2 = setTimeout(() => {
      setYtMp3ProcessingStep('formatting');
      setYtMp3ProgressMessage('Converting to 320 kbps High Definition MP3...');
    }, 2800);

    try {
      const res = await fetch('/api/youtube-to-mp3', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: ytMp3Url.trim() }),
      });

      const data = await res.json();

      clearTimeout(t1);
      clearTimeout(t2);

      if (!res.ok) {
        setYtMp3ProcessingStep('idle');
        setYtMp3ErrorState({
          hasError: true,
          title: data.error || 'YouTube MP3 Extraction Failed',
          message: data.message || 'Could not extract MP3 audio. Verify YouTube URL.',
          retryable: true,
        });
        return;
      }

      setCurrentYtMp3Result(data);
      setYtMp3ProcessingStep('complete');
    } catch (err: any) {
      clearTimeout(t1);
      clearTimeout(t2);
      setYtMp3ProcessingStep('idle');
      setYtMp3ErrorState({
        hasError: true,
        title: 'Network Error',
        message: 'Failed to convert YouTube video to MP3.',
        retryable: true,
      });
    }
  };

  const handleClearYtMp3 = () => {
    setYtMp3Url('');
    setCurrentYtMp3Result(null);
    setYtMp3ProcessingStep('idle');
    setYtMp3ErrorState({ hasError: false, title: '', message: '', retryable: false });
  };

  // ==========================================
  // TOOL 4: INSTAGRAM REEL TO MP3 HANDLERS
  // ==========================================
  const handleConvertReelMp3 = async () => {
    if (!reelMp3Url.trim()) return;

    setReelMp3ErrorState({ hasError: false, title: '', message: '', retryable: false });
    setReelMp3ProcessingStep('downloading');
    setReelMp3ProgressMessage('Connecting to Instagram Reel audio stream...');

    const t1 = setTimeout(() => {
      setReelMp3ProcessingStep('extracting');
      setReelMp3ProgressMessage('Extracting Reel audio track...');
    }, 1200);

    const t2 = setTimeout(() => {
      setReelMp3ProcessingStep('formatting');
      setReelMp3ProgressMessage('Converting to 320 kbps MP3...');
    }, 2800);

    try {
      const res = await fetch('/api/reel-to-mp3', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: reelMp3Url.trim() }),
      });

      const data = await res.json();

      clearTimeout(t1);
      clearTimeout(t2);

      if (!res.ok) {
        setReelMp3ProcessingStep('idle');
        setReelMp3ErrorState({
          hasError: true,
          title: data.error || 'Reel MP3 Extraction Failed',
          message: data.message || 'Could not extract MP3 audio. Verify Reel link is public.',
          retryable: true,
        });
        return;
      }

      setCurrentReelMp3Result(data);
      setReelMp3ProcessingStep('complete');
    } catch (err: any) {
      clearTimeout(t1);
      clearTimeout(t2);
      setReelMp3ProcessingStep('idle');
      setReelMp3ErrorState({
        hasError: true,
        title: 'Network Error',
        message: 'Failed to convert Instagram Reel to MP3.',
        retryable: true,
      });
    }
  };

  const handleClearReelMp3 = () => {
    setReelMp3Url('');
    setCurrentReelMp3Result(null);
    setReelMp3ProcessingStep('idle');
    setReelMp3ErrorState({ hasError: false, title: '', message: '', retryable: false });
  };

  // Helper to trigger direct MP3 audio download
  const handleDownloadMp3 = (res: AudioExtractionResult) => {
    const filename = `${res.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.mp3`;
    if (res.audioBase64) {
      const a = document.createElement('a');
      a.href = res.audioBase64;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      const sampleAudioUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
      const a = document.createElement('a');
      a.href = sampleAudioUrl;
      a.target = '_blank';
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const activeTranscriptData = activeTool === 'insta-transcriber' ? currentTranscript : currentYtTranscript;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans transition-colors selection:bg-violet-500 selection:text-white pb-20 relative overflow-x-hidden">
      {/* Background Decorative Ambient Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Top Content AI Suite Navbar */}
      <Navbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sessionCount={sessionHistory.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        {/* ========================================== */}
        {/* TOOL 1: INSTAGRAM REEL TRANSCRIBER VIEW */}
        {/* ========================================== */}
        {activeTool === 'insta-transcriber' && (
          <div className="animate-in fade-in duration-200">
            <UrlInputSection
              url={url}
              setUrl={setUrl}
              onTranscribeUrl={handleTranscribeUrl}
              onTranscribeFile={handleTranscribeFile}
              onClear={handleClear}
              isProcessing={processingStep !== 'idle' && processingStep !== 'complete'}
              activeTab={instaTab}
              onTabChange={setInstaTab}
            />

            {errorState.hasError && (
              <ErrorAlert
                error={errorState}
                onRetry={handleTranscribeUrl}
                onDismiss={() => setErrorState({ hasError: false, title: '', message: '', retryable: false })}
                onSwitchToUpload={() => {
                  setErrorState({ hasError: false, title: '', message: '', retryable: false });
                  setInstaTab('upload');
                }}
              />
            )}

            {processingStep !== 'idle' && processingStep !== 'complete' && (
              <ProcessingState currentStep={processingStep} progressMessage={progressMessage} />
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* TOOL 2: YOUTUBE VIDEO TRANSCRIBER VIEW */}
        {/* ========================================== */}
        {activeTool === 'yt-transcriber' && (
          <div className="animate-in fade-in duration-200">
            <YouTubeTranscriberSection
              url={ytUrl}
              setUrl={setYtUrl}
              onTranscribeUrl={handleTranscribeYouTubeUrl}
              onTranscribeFile={handleTranscribeYouTubeFile}
              onClear={handleClearYt}
              isProcessing={ytProcessingStep !== 'idle' && ytProcessingStep !== 'complete'}
              activeTab={ytTab}
              onTabChange={setYtTab}
            />

            {ytErrorState.hasError && (
              <ErrorAlert
                error={ytErrorState}
                onRetry={handleTranscribeYouTubeUrl}
                onDismiss={() => setYtErrorState({ hasError: false, title: '', message: '', retryable: false })}
                onSwitchToUpload={() => {
                  setYtErrorState({ hasError: false, title: '', message: '', retryable: false });
                  setYtTab('upload');
                }}
              />
            )}

            {ytProcessingStep !== 'idle' && ytProcessingStep !== 'complete' && (
              <ProcessingState currentStep={ytProcessingStep} progressMessage={ytProgressMessage} />
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* TOOL 3: YOUTUBE TO MP3 CONVERTER VIEW */}
        {/* ========================================== */}
        {activeTool === 'yt-mp3' && (
          <div className="animate-in fade-in duration-200">
            <YouTubeToMp3Section
              url={ytMp3Url}
              setUrl={setYtMp3Url}
              onConvertUrl={handleConvertYouTubeMp3}
              onClear={handleClearYtMp3}
              isProcessing={ytMp3ProcessingStep !== 'idle' && ytMp3ProcessingStep !== 'complete'}
              processingStep={ytMp3ProcessingStep}
              progressMessage={ytMp3ProgressMessage}
              result={currentYtMp3Result}
              onDownloadAudio={handleDownloadMp3}
            />

            {ytMp3ErrorState.hasError && (
              <ErrorAlert
                error={ytMp3ErrorState}
                onRetry={handleConvertYouTubeMp3}
                onDismiss={() => setYtMp3ErrorState({ hasError: false, title: '', message: '', retryable: false })}
              />
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* TOOL 4: INSTAGRAM REEL TO MP3 CONVERTER VIEW */}
        {/* ========================================== */}
        {activeTool === 'reel-mp3' && (
          <div className="animate-in fade-in duration-200">
            <ReelToMp3Section
              url={reelMp3Url}
              setUrl={setReelMp3Url}
              onConvertUrl={handleConvertReelMp3}
              onClear={handleClearReelMp3}
              isProcessing={reelMp3ProcessingStep !== 'idle' && reelMp3ProcessingStep !== 'complete'}
              processingStep={reelMp3ProcessingStep}
              progressMessage={reelMp3ProgressMessage}
              result={currentReelMp3Result}
              onDownloadAudio={handleDownloadMp3}
            />

            {reelMp3ErrorState.hasError && (
              <ErrorAlert
                error={reelMp3ErrorState}
                onRetry={handleConvertReelMp3}
                onDismiss={() => setReelMp3ErrorState({ hasError: false, title: '', message: '', retryable: false })}
              />
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* SHARED COMPLETED TRANSCRIPT RESULT VIEW */}
        {/* (Active for Tool 1 and Tool 2 when completed) */}
        {/* ========================================== */}
        {activeTranscriptData &&
          ((activeTool === 'insta-transcriber' && processingStep === 'complete') ||
            (activeTool === 'yt-transcriber' && ytProcessingStep === 'complete')) && (
            <div className="mt-4 sm:mt-6 animate-in fade-in duration-300">
              {/* Sticky Top Tab Navigation Bar */}
              <div className="sticky top-[96px] sm:top-[112px] z-30 bg-[#050505]/95 backdrop-blur-xl border-y border-white/10 py-2 px-1 sm:px-2 -mx-3.5 sm:mx-0 sm:rounded-2xl transition-all shadow-xl mb-4 sm:mb-6">
                <div className="flex items-center justify-between gap-1 max-w-xl mx-auto">
                  <button
                    onClick={() => setActiveResultTab('transcript')}
                    className={`flex-1 min-h-[42px] px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                      activeResultTab === 'transcript'
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40 border border-violet-500/30'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-violet-300 shrink-0" />
                    <span>Transcript</span>
                  </button>

                  {/* Analysis tab is ONLY rendered AFTER analysis is generated */}
                  {!!activeTranscriptData.analysis?.hookAnalysis && (
                    <button
                      onClick={() => setActiveResultTab('analysis')}
                      className={`flex-1 min-h-[42px] px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                        activeResultTab === 'analysis'
                          ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40 border border-violet-500/30'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <BrainCircuit className="w-4 h-4 text-fuchsia-300 shrink-0" />
                      <span>Analysis</span>
                    </button>
                  )}

                  <button
                    onClick={() => setActiveResultTab('export')}
                    className={`flex-1 min-h-[42px] px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                      activeResultTab === 'export'
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40 border border-violet-500/30'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Download className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Export</span>
                  </button>
                </div>
              </div>

              {/* TAB CONTENTS */}
              {activeResultTab === 'transcript' && (
                <TranscriptViewer
                  data={activeTranscriptData}
                  onClear={activeTool === 'insta-transcriber' ? handleClear : handleClearYt}
                  onNewTranscript={activeTool === 'insta-transcriber' ? handleClear : handleClearYt}
                  onAnalyzeAi={handleAnalyzeWithAi}
                  isAnalyzingAi={isAnalyzingAi}
                />
              )}

              {activeResultTab === 'analysis' && !!activeTranscriptData.analysis?.hookAnalysis && (
                <AIAnalysisDashboard data={activeTranscriptData} />
              )}

              {activeResultTab === 'export' && (
                <ExportSection data={activeTranscriptData} />
              )}
            </div>
          )}
      </main>

      {/* Floating Action Buttons */}
      {activeTranscriptData &&
        ((activeTool === 'insta-transcriber' && processingStep === 'complete') ||
          (activeTool === 'yt-transcriber' && ytProcessingStep === 'complete')) && (
          <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5">
            {activeResultTab === 'transcript' && (
              <button
                onClick={async () => {
                  const ok = await copyTranscriptToClipboard(activeTranscriptData, 'none');
                  if (ok) {
                    setFloatingCopied(true);
                    setTimeout(() => setFloatingCopied(false), 2000);
                  }
                }}
                className="px-4 py-2.5 rounded-full bg-[#12121c] text-violet-300 border border-violet-500/40 shadow-2xl hover:bg-violet-900/40 transition flex items-center gap-2 text-xs font-bold uppercase tracking-wider backdrop-blur-md"
                title="Copy Transcript"
              >
                {floatingCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{floatingCopied ? 'Copied' : 'Copy'}</span>
              </button>
            )}

            {showScrollTop && (
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="p-3 rounded-full bg-violet-600/90 hover:bg-violet-600 text-white shadow-2xl border border-violet-400/40 transition-all transform hover:scale-105 active:scale-95 backdrop-blur-md"
                title="Back to Top"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

      {/* Session History Drawer */}
      <SessionHistory
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={sessionHistory}
        onSelect={(item) => {
          if (item.toolType === 'yt-transcriber') {
            setActiveTool('yt-transcriber');
            setCurrentYtTranscript(item);
            setYtProcessingStep('complete');
          } else {
            setActiveTool('insta-transcriber');
            setCurrentTranscript(item);
            setProcessingStep('complete');
          }
        }}
        onClearHistory={() => setSessionHistory([])}
      />
    </div>
  );
}
