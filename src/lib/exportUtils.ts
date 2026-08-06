import { jsPDF } from 'jspdf';
import { TranscriptData, ViewingMode } from '../types';

/**
 * Format timestamp string "MM:SS" or "HH:MM:SS" into SRT time "HH:MM:SS,mmm"
 */
function toSrtTime(timeStr: string): string {
  const parts = timeStr.trim().split(':').map(Number);
  let seconds = 0;
  if (parts.length === 2) {
    seconds = parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else {
    seconds = parts[0] || 0;
  }

  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = 0;

  const pad = (n: number, z = 2) => String(n).padStart(z, '0');
  const padMs = (n: number) => String(n).padStart(3, '0');

  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${padMs(ms)}`;
}

/**
 * Format timestamp string into VTT time "HH:MM:SS.mmm"
 */
function toVttTime(timeStr: string): string {
  return toSrtTime(timeStr).replace(',', '.');
}

/**
 * Generate formatted export text content based on viewing mode
 */
export function getFormattedTextForExport(data: TranscriptData, mode: ViewingMode): string {
  let content = `AI REEL TRANSCRIBER - VERBATIM TRANSCRIPT\n`;
  content += `Title: ${data.title}\n`;
  content += `Source URL: ${data.url}\n`;
  content += `Duration: ${data.durationFormatted} | Language: ${data.detectedLanguage} | Words: ${data.wordCount} | Speed: ${data.wpm} WPM\n`;
  content += `Date Generated: ${new Date(data.createdAt).toLocaleDateString()}\n`;
  content += `--------------------------------------------------------------------------------\n\n`;

  if (mode === '5sec' && data.timestamps5s?.length) {
    content += data.timestamps5s.map(item => `[${item.time}] ${item.text}`).join('\n\n');
  } else if (mode === 'sentence' && data.timestampsSentence?.length) {
    content += data.timestampsSentence
      .map(seg => `[${seg.startTime} - ${seg.endTime}] ${seg.emotion ? `(${seg.emotion}) ` : ''}${seg.text}`)
      .join('\n\n');
  } else {
    content += data.verbatimText;
  }

  return content;
}

/**
 * Generate full Markdown report text
 */
export function getMarkdownReport(data: TranscriptData): string {
  const analysis = data.analysis || {};
  let md = `# ${data.title}\n\n`;
  md += `**Source URL:** [Instagram Reel](${data.url})\n`;
  md += `**Duration:** ${data.durationFormatted} | **Language:** ${data.detectedLanguage} | **Word Count:** ${data.wordCount} | **Speed:** ${data.wpm} WPM\n\n`;

  md += `--- \n\n## 📝 Verbatim Transcript\n\n`;
  md += `${data.verbatimText}\n\n`;

  if (analysis.hookAnalysis) {
    md += `\n---\n\n## 🎯 Hook Analysis\n`;
    md += `- **Opening Hook:** "${analysis.hookAnalysis.hook}"\n`;
    md += `- **Hook Rating:** ${analysis.hookAnalysis.score}/100\n`;
    md += `- **Why It Grabs Attention:** ${analysis.hookAnalysis.whyItGrabsAttention}\n`;
    md += `- **Pattern Interrupt:** ${analysis.hookAnalysis.patternInterruptUsed}\n`;
    md += `- **Curiosity Gap:** ${analysis.hookAnalysis.curiosityGap}\n`;
    md += `- **Emotion Triggered:** ${analysis.hookAnalysis.emotionTriggered}\n`;
  }

  if (analysis.storyStructure) {
    md += `\n---\n\n## 📖 Story Structure\n`;
    md += `- **Hook:** ${analysis.storyStructure.hook}\n`;
    md += `- **Problem:** ${analysis.storyStructure.problem}\n`;
    md += `- **Story:** ${analysis.storyStructure.story}\n`;
    md += `- **Value:** ${analysis.storyStructure.value}\n`;
    md += `- **Proof:** ${analysis.storyStructure.proof}\n`;
    md += `- **CTA:** ${analysis.storyStructure.cta}\n`;
  }

  if (analysis.psychologicalTriggers && analysis.psychologicalTriggers.length > 0) {
    md += `\n---\n\n## 🧠 Psychological Triggers\n`;
    analysis.psychologicalTriggers.forEach((item) => {
      md += `- **${item.trigger}:** ${item.present ? '✅ Present' : '❌ Absent'} - ${item.explanation}\n`;
    });
  }

  if (analysis.ctaAnalysis) {
    md += `\n---\n\n## 🚀 Call to Action (CTA) Analysis\n`;
    md += `- **Primary CTA:** ${analysis.ctaAnalysis.primaryCTA}\n`;
    md += `- **Secondary CTA:** ${analysis.ctaAnalysis.secondaryCTA}\n`;
    md += `- **Hidden CTA:** ${analysis.ctaAnalysis.hiddenCTA}\n`;
    md += `- **Quality Score:** ${analysis.ctaAnalysis.ctaQualityScore}/100\n`;
    md += `- **Suggested Better CTA:** ${analysis.ctaAnalysis.suggestedBetterCTA}\n`;
  }

  if (analysis.speakingAnalysis) {
    md += `\n---\n\n## 🎙️ Speaking & Delivery Analysis\n`;
    md += `- **Speaking Speed:** ${analysis.speakingAnalysis.speakingSpeed} (${analysis.speakingAnalysis.wordsPerMinute} WPM)\n`;
    md += `- **Energy Level:** ${analysis.speakingAnalysis.energyLevel}\n`;
    md += `- **Confidence:** ${analysis.speakingAnalysis.confidence}\n`;
    md += `- **Avg Sentence Length:** ${analysis.speakingAnalysis.avgSentenceLength}\n`;
    md += `- **Readability:** ${analysis.speakingAnalysis.readabilityGrade}\n`;
    md += `- **Target Audience Level:** ${analysis.speakingAnalysis.audienceLevel}\n`;
    md += `- **Filler Word Usage:** ${analysis.speakingAnalysis.fillerWordUsage}\n`;
  }

  return md;
}

/**
 * Helper to download raw blob file
 */
function downloadFile(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 1. Download TXT
 */
export function downloadTXT(data: TranscriptData, mode: ViewingMode = 'none') {
  const content = getFormattedTextForExport(data, mode);
  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  downloadFile(content, `${safeTitle}_transcript.txt`, 'text/plain;charset=utf-8');
}

/**
 * Download Markdown (.md)
 */
export function downloadMarkdown(data: TranscriptData) {
  const md = getMarkdownReport(data);
  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  downloadFile(md, `${safeTitle}_report.md`, 'text/markdown;charset=utf-8');
}

/**
 * Download JSON (.json)
 */
export function downloadJSON(data: TranscriptData) {
  const jsonStr = JSON.stringify(data, null, 2);
  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  downloadFile(jsonStr, `${safeTitle}_data.json`, 'application/json;charset=utf-8');
}

/**
 * 2. Download DOCX (Compatible HTML-Word Document Blob)
 */
export function downloadDOCX(data: TranscriptData, mode: ViewingMode = 'none') {
  const formattedText = getFormattedTextForExport(data, mode).replace(/\n/g, '<br/>');
  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';

  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${data.title}</title>
      <style>
        body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.6; color: #1e293b; margin: 40px; }
        h1 { color: #0f172a; font-size: 18pt; margin-bottom: 5px; }
        .meta { background-color: #f1f5f9; padding: 12px; border-radius: 6px; font-size: 10pt; color: #475569; margin-bottom: 20px; }
        .content { background: #ffffff; padding: 15px; font-size: 11pt; }
        .timestamp { color: #2563eb; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>AI Reel Transcriber - Verbatim Transcript & Report</h1>
      <div class="meta">
        <strong>Title:</strong> ${data.title}<br/>
        <strong>URL:</strong> ${data.url}<br/>
        <strong>Duration:</strong> ${data.durationFormatted} | <strong>Language:</strong> ${data.detectedLanguage} | <strong>Words:</strong> ${data.wordCount} | <strong>Speed:</strong> ${data.wpm} WPM
      </div>
      <div class="content">
        ${formattedText}
      </div>
    </body>
    </html>
  `;

  downloadFile(htmlContent, `${safeTitle}_transcript.doc`, 'application/msword;charset=utf-8');
}

/**
 * 3. Download PDF (Using jsPDF)
 */
export function downloadPDF(data: TranscriptData, mode: ViewingMode = 'none') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text('AI Reel Transcriber - Report', margin, 20);

  // Metadata block
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105); // slate-600

  doc.setFillColor(241, 245, 249); // slate-100
  doc.roundedRect(margin, 25, contentWidth, 24, 3, 3, 'F');

  doc.text(`Title: ${data.title.substring(0, 70)}`, margin + 4, 31);
  doc.text(`Source: ${data.url.substring(0, 75)}`, margin + 4, 37);
  doc.text(
    `Duration: ${data.durationFormatted}  |  Language: ${data.detectedLanguage}  |  Words: ${data.wordCount}  |  Speed: ${data.wpm} WPM`,
    margin + 4,
    43
  );

  // Body Content
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59); // slate-800
  let yPosition = 57;

  let textToRender = '';
  if (mode === '5sec' && data.timestamps5s?.length) {
    textToRender = data.timestamps5s.map(item => `[${item.time}] ${item.text}`).join('\n\n');
  } else if (mode === 'sentence' && data.timestampsSentence?.length) {
    textToRender = data.timestampsSentence
      .map(s => `[${s.startTime} - ${s.endTime}] ${s.emotion ? `(${s.emotion}) ` : ''}${s.text}`)
      .join('\n\n');
  } else {
    textToRender = data.verbatimText;
  }

  const lines = doc.splitTextToSize(textToRender, contentWidth);

  for (let i = 0; i < lines.length; i++) {
    if (yPosition > 275) {
      doc.addPage();
      yPosition = 20;
    }
    doc.text(lines[i], margin, yPosition);
    yPosition += 6;
  }

  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  doc.save(`${safeTitle}_report.pdf`);
}

/**
 * 4. Download SRT Subtitles
 */
export function downloadSRT(data: TranscriptData) {
  let srtContent = '';
  const segments = data.timestampsSentence?.length
    ? data.timestampsSentence
    : data.timestamps5s.map((item, idx, arr) => {
        const nextTime = arr[idx + 1] ? arr[idx + 1].time : data.durationFormatted;
        return {
          id: String(idx + 1),
          startTime: item.time,
          endTime: nextTime,
          text: item.text,
        };
      });

  segments.forEach((seg, index) => {
    const start = toSrtTime(seg.startTime);
    const end = toSrtTime(seg.endTime);
    srtContent += `${index + 1}\n${start} --> ${end}\n${seg.text}\n\n`;
  });

  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  downloadFile(srtContent, `${safeTitle}.srt`, 'application/x-subrip;charset=utf-8');
}

/**
 * 5. Download VTT Subtitles
 */
export function downloadVTT(data: TranscriptData) {
  let vttContent = `WEBVTT - AI Reel Transcriber Output\n\n`;
  const segments = data.timestampsSentence?.length
    ? data.timestampsSentence
    : data.timestamps5s.map((item, idx, arr) => {
        const nextTime = arr[idx + 1] ? arr[idx + 1].time : data.durationFormatted;
        return {
          id: String(idx + 1),
          startTime: item.time,
          endTime: nextTime,
          text: item.text,
        };
      });

  segments.forEach((seg, index) => {
    const start = toVttTime(seg.startTime);
    const end = toVttTime(seg.endTime);
    vttContent += `${index + 1}\n${start} --> ${end}\n${seg.text}\n\n`;
  });

  const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'transcript';
  downloadFile(vttContent, `${safeTitle}.vtt`, 'text/vtt;charset=utf-8');
}

/**
 * 6. Copy to Clipboard
 */
export async function copyTranscriptToClipboard(data: TranscriptData, mode: ViewingMode): Promise<boolean> {
  const content = getFormattedTextForExport(data, mode);
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
}

