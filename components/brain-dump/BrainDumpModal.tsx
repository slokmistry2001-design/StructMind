'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import BrainDumpSkeleton from './BrainDumpSkeleton';
import BrainDumpConfirm from './BrainDumpConfirm';
import { IconMic } from '@/components/ui/Icons';
import { type ParsedDump, type ConfirmItem } from '@/types/brainDump';
import { saveBrainDump } from '@/lib/actions/saveBrainDump';
import { createClient } from '@/lib/supabase/client';

const PLACEHOLDERS = [
  'Went to gym, benched 185 for 3 sets of 5...',
  'Read 30 pages of Psychology of Money...',
  'Spent $40 on groceries, $12 on coffee...',
  'Had a great convo with Marcus about the deal...',
  'Finished chapter 4, feeling good about the exam...',
  'Ran 5k, legs are sore, slept 7 hours last night...',
];

type RecordingState = 'idle' | 'recording' | 'transcribing' | 'cleaning' | 'ready';

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess?: (message: string) => void;
}

export default function BrainDumpModal({ isOpen, onClose, onSaveSuccess }: BrainDumpModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'input' | 'confirm'>('input');
  const [parsed, setParsed] = useState<ParsedDump | null>(null);
  const [rawText, setRawText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [statusBanner, setStatusBanner] = useState<{ msg: string; color: string } | null>(null);

  // Refs that survive re-renders
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const isRecordingRef = useRef(false);
  const textRef = useRef('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const interimRef = useRef('');
  const baseTextRef = useRef('');
  const originalCleanedRef = useRef('');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number>(0);
  const userIdRef = useRef<string | null>(null);

  const isRecording = recordingState === 'recording';

  useEffect(() => { textRef.current = text; }, [text]);

  // Fetch userId once on mount
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      userIdRef.current = data?.user?.id ?? null;
    });
  }, []);

  // Cycle placeholder while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const t = setInterval(() => {
      setPlaceholderIdx(i => (i + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(t);
  }, [isOpen]);

  // Waveform visualizer — only active while recording
  useEffect(() => {
    if (recordingState !== 'recording') {
      cancelAnimationFrame(animFrameRef.current);
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioCtx = new AudioContext();
    audioCtxRef.current = audioCtx;
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const draw = () => {
        if (!isRecordingRef.current) return;
        animFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = canvas.width / 16;
        for (let i = 0; i < 16; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height;
          const x = i * barWidth + barWidth * 0.1;
          ctx.fillStyle = '#9C4A32';
          ctx.beginPath();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ((ctx as any).roundRect) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (ctx as any).roundRect(x, canvas.height - barHeight, barWidth * 0.8, barHeight, 2);
          } else {
            ctx.rect(x, canvas.height - barHeight, barWidth * 0.8, barHeight);
          }
          ctx.fill();
        }
      };
      draw();
    }).catch(() => {});

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      audioCtx.close().catch(() => {});
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordingState]);

  const stopRecording = useCallback(() => {
    isRecordingRef.current = false;
    if (mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current?.stop();
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    interimRef.current = '';
  }, []);

  async function sendToWhisper(blob: Blob, mimeType: string) {
    setRecordingState('transcribing');
    setStatusBanner({ msg: 'Transcribing audio...', color: 'var(--text-secondary)' });
    try {
      const ext = mimeType.includes('mp4') ? 'm4a' : 'webm';
      const form = new FormData();
      form.append('audio', new File([blob], `recording.${ext}`, { type: mimeType }));
      if (userIdRef.current) form.append('userId', userIdRef.current);

      const res = await fetch('/api/transcribe', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Transcription failed');
      const { transcript } = await res.json() as { transcript: string };
      const whisperText = transcript?.trim() ?? '';

      if (!whisperText) {
        setRecordingState('idle');
        setStatusBanner(null);
        return;
      }

      // Replace interim/live text with whisper result before cleaning
      setText(whisperText);
      textRef.current = whisperText;

      await cleanText(whisperText);
    } catch {
      // Whisper failed — keep Web Speech accumulated text, show amber banner
      setRecordingState('ready');
      setStatusBanner({
        msg: 'Could not enhance — please review manually',
        color: 'var(--accent-amber)',
      });
    }
  }

  async function cleanText(raw: string) {
    if (!userIdRef.current) {
      setRecordingState('ready');
      setStatusBanner({ msg: 'Voice note ready — review and edit', color: 'var(--accent-grass)' });
      return;
    }
    setRecordingState('cleaning');
    setStatusBanner({ msg: 'AI is cleaning your note...', color: 'var(--text-secondary)' });
    try {
      const res = await fetch('/api/brain-dump/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: raw, userId: userIdRef.current }),
      });
      if (!res.ok) throw new Error('Cleaning failed');
      const { cleanedText } = await res.json() as { cleanedText: string };
      originalCleanedRef.current = cleanedText;
      setText(cleanedText);
      setRecordingState('ready');
      setStatusBanner({ msg: 'Voice note cleaned — review and edit', color: 'var(--accent-grass)' });
    } catch {
      setRecordingState('ready');
      setStatusBanner({
        msg: 'Could not enhance — please review manually',
        color: 'var(--accent-amber)',
      });
    }
  }

  async function startRecording() {
    // Start Web Speech API for live interim display
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      baseTextRef.current = textRef.current;
      interimRef.current = '';

      recognition.onresult = (e: SpeechRecognitionEvent) => {
        let interim = '';
        let finals = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) {
            finals += e.results[i][0].transcript + ' ';
          } else {
            interim += e.results[i][0].transcript;
          }
        }
        const base = baseTextRef.current;
        if (finals) baseTextRef.current = (base ? base.trimEnd() + ' ' : '') + finals;
        interimRef.current = interim;
        setText((baseTextRef.current + interim).trim());
      };

      recognition.onerror = (e: { error: string }) => {
        if (e.error !== 'aborted' && e.error !== 'no-speech') {
          // Non-fatal — MediaRecorder is still running
        }
      };
      recognition.onend = () => {
        if (isRecordingRef.current) {
          try { recognition.start(); } catch { /* already started */ }
        }
      };
      recognitionRef.current = recognition;
      recognition.start();
    }

    // Start MediaRecorder for Whisper (primary)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType =
        ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
          .find(t => MediaRecorder.isTypeSupported(t)) ?? 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        streamRef.current = null;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size > 0) sendToWhisper(blob, mimeType);
        mediaRecorderRef.current = null;
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      isRecordingRef.current = true;
      setRecordingState('recording');
      setStatusBanner(null);
    } catch {
      // Mic denied or MediaRecorder unavailable
      if (!SR) {
        setError('Microphone access needed for voice input');
        setRecordingState('idle');
      } else {
        // Web Speech already started — use it as sole method
        isRecordingRef.current = true;
        setRecordingState('recording');
        setStatusBanner(null);
      }
    }
  }

  function handleStopRecording() {
    isRecordingRef.current = false;
    setRecordingState('transcribing');

    // Stop Web Speech
    recognitionRef.current?.stop();
    recognitionRef.current = null;

    // If MediaRecorder was running, its onstop fires sendToWhisper
    // If not, use accumulated Web Speech text
    if (mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current?.stop();
    } else {
      // No MediaRecorder — use Web Speech text directly
      const accumulated = textRef.current;
      if (accumulated.trim()) {
        cleanText(accumulated);
      } else {
        setRecordingState('idle');
        setStatusBanner(null);
      }
    }

    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    interimRef.current = '';
  }

  function handleMicToggle() {
    if (recordingState === 'recording') {
      handleStopRecording();
    } else if (recordingState === 'idle' || recordingState === 'ready') {
      startRecording();
    }
  }

  async function handleSubmit() {
    if (!text.trim() || isProcessing) return;
    if (isRecordingRef.current) stopRecording();

    // Fire corrections learning silently in background
    if (originalCleanedRef.current && userIdRef.current) {
      fetch('/api/brain-dump/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original: originalCleanedRef.current,
          edited: text.trim(),
          userId: userIdRef.current,
        }),
      }).catch(() => {});
    }

    setIsProcessing(true);
    setError(null);
    try {
      const res = await fetch('/api/brain-dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Try again.');
        return;
      }
      setRawText(text.trim());
      setParsed(data.parsed as ParsedDump);
      setView('confirm');
    } catch {
      setError('Could not reach the server. Check your connection.');
    } finally {
      setIsProcessing(false);
    }
  }

  // Reset all state when modal closes
  useEffect(() => {
    if (!isOpen) {
      if (isRecordingRef.current) stopRecording();
      setText('');
      setIsProcessing(false);
      setError(null);
      setView('input');
      setParsed(null);
      setRawText('');
      setIsSaving(false);
      setSaveError(null);
      setPlaceholderIdx(0);
      setRecordingState('idle');
      setStatusBanner(null);
      originalCleanedRef.current = '';
      interimRef.current = '';
      baseTextRef.current = '';
    }
  }, [isOpen, stopRecording]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Focus textarea when modal opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => textareaRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const isBusy = recordingState === 'transcribing' || recordingState === 'cleaning';
  const showSkeleton = isProcessing || isBusy;

  return (
    <div
      className="bd-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Brain Dump"
    >
      <div className="bd-panel">

        {/* ── Confirm view ────────────────────────────────── */}
        {view === 'confirm' && parsed ? (
          <>
            <div className="bd-header">
              <h2 className="bd-title">Review &amp; Save</h2>
              <p className="bd-subtitle">Uncheck anything you don&apos;t want saved.</p>
            </div>
            {saveError && (
              <p className="bd-error" role="alert" style={{ marginBottom: 12 }}>{saveError}</p>
            )}
            <BrainDumpConfirm
              parsed={parsed}
              onBack={() => { setView('input'); setSaveError(null); }}
              onConfirm={async (items: ConfirmItem[]) => {
                setIsSaving(true);
                setSaveError(null);
                try {
                  await saveBrainDump(rawText, parsed, items);
                  const flowCount = new Set(items.map(i => i.flow)).size;
                  onSaveSuccess?.(`${items.length} ${items.length === 1 ? 'entry' : 'entries'} logged across ${flowCount} ${flowCount === 1 ? 'Flow' : 'Flows'}`);
                  onClose();
                } catch (err) {
                  setSaveError(err instanceof Error ? err.message : 'Failed to save. Try again.');
                } finally {
                  setIsSaving(false);
                }
              }}
              isSaving={isSaving}
            />
          </>
        ) : (
          <>
            {/* ── Input view ──────────────────────────────── */}
            <div className="bd-header">
              <h2 className="bd-title">Brain Dump</h2>
              <p className="bd-subtitle">What happened today? Drop everything — AI sorts it out.</p>
            </div>

            {/* Status banner */}
            {statusBanner && (
              <div className="bd-status-banner" style={{ '--banner-color': statusBanner.color } as React.CSSProperties}>
                <span>{statusBanner.msg}</span>
                {recordingState === 'ready' && (
                  <button
                    className="bd-banner-dismiss"
                    onClick={() => setStatusBanner(null)}
                    type="button"
                    aria-label="Dismiss"
                  >×</button>
                )}
              </div>
            )}

            {/* Recording pill */}
            {recordingState === 'recording' && (
              <div className="bd-rec-pill">
                <span className="bd-rec-indicator" aria-hidden="true" />
                REC
              </div>
            )}

            {/* Textarea or skeleton */}
            {showSkeleton ? (
              <div className="bd-skeleton-wrap">
                <p className="bd-processing-label">
                  {isProcessing ? 'Parsing your dump...' : isBusy ? (
                    recordingState === 'transcribing' ? 'Transcribing audio...' : 'AI is cleaning your note...'
                  ) : ''}
                </p>
                <BrainDumpSkeleton />
              </div>
            ) : (
              <div className="bd-textarea-wrap">
                <textarea
                  ref={textareaRef}
                  className={`bd-textarea${isRecording ? ' bd-textarea--recording' : ''}`}
                  placeholder={PLACEHOLDERS[placeholderIdx]}
                  rows={8}
                  aria-label="Brain dump input"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />

                {/* Waveform canvas */}
                <canvas
                  ref={canvasRef}
                  className="bd-waveform"
                  width={480}
                  height={32}
                  aria-hidden="true"
                  style={{ opacity: isRecording ? 1 : 0 }}
                />

                {/* Mic button */}
                <button
                  className={`bd-mic-btn${isRecording ? ' bd-mic-btn--active' : ''}`}
                  type="button"
                  onClick={handleMicToggle}
                  disabled={isBusy}
                  aria-label={isRecording ? 'Stop recording' : 'Record voice input'}
                  title={isRecording ? 'Tap to stop' : 'Record voice (Whisper AI)'}
                >
                  {isRecording && <span className="bd-rec-dot" aria-hidden="true" />}
                  <IconMic
                    size={15}
                    color={isRecording ? 'var(--accent-coral)' : 'var(--text-tertiary)'}
                  />
                </button>
              </div>
            )}

            {/* Inline error */}
            {error && (
              <p className="bd-error" role="alert">{error}</p>
            )}

            {/* Actions */}
            <div className="bd-actions">
              <button
                className="btn-ghost bd-cancel"
                onClick={onClose}
                type="button"
                disabled={isProcessing || isBusy}
              >
                Cancel
              </button>
              <button
                className="btn-primary bd-submit"
                type="button"
                onClick={handleSubmit}
                disabled={!text.trim() || isProcessing || isBusy || isRecording}
              >
                {isRecording ? 'Recording...' : 'Process with AI'}
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        .bd-backdrop {
          position: fixed;
          inset: 0;
          z-index: 200;
          background: rgba(0, 0, 0, 0.72);
          backdrop-filter: blur(3px);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          animation: bd-fade-in 0.18s ease-out both;
        }

        @media (min-width: 640px) {
          .bd-backdrop {
            align-items: center;
          }
        }

        .bd-panel {
          width: 100%;
          max-height: 92dvh;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 16px 16px 0 0;
          padding: 24px 20px 32px;

          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.025) 3px,
              rgba(200,184,154,0.025) 4px
            ),
            linear-gradient(160deg, rgba(255,255,255,0.03) 0%, transparent 60%),
            var(--surface);
          border: 1px solid var(--border-emphasis);
          border-bottom: none;
          box-shadow: var(--shadow-elevated);

          animation: bd-slide-up 0.22s var(--spring) both;
        }

        @media (min-width: 640px) {
          .bd-panel {
            width: 100%;
            max-width: 520px;
            max-height: 88dvh;
            max-height: 88vh;
            border-radius: 16px;
            border-bottom: 1px solid var(--border-emphasis);
            padding: 32px 32px 36px;
            animation: bd-scale-in 0.2s var(--spring) both;
          }
        }

        .bd-header {
          margin-bottom: 20px;
        }

        .bd-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.875rem;
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 4px;
          line-height: 1.15;
        }

        .bd-subtitle {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        /* Status banner */
        .bd-status-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 7px 12px;
          border-radius: 8px;
          margin-bottom: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: var(--banner-color, var(--text-secondary));
          background: color-mix(in srgb, var(--banner-color, var(--text-secondary)) 10%, transparent);
          border: 1px solid color-mix(in srgb, var(--banner-color, var(--text-secondary)) 25%, transparent);
        }

        .bd-banner-dismiss {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--banner-color, var(--text-secondary));
          font-size: 1rem;
          line-height: 1;
          padding: 0 0 0 8px;
          opacity: 0.7;
          transition: opacity 0.15s;
        }
        .bd-banner-dismiss:hover { opacity: 1; }

        /* Recording pill */
        .bd-rec-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 9px;
          border-radius: 20px;
          margin-bottom: 8px;
          font-family: 'DM Mono', monospace;
          font-size: 0.5625rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #9C4A32;
          background: rgba(156,74,50,0.15);
          border: 1px solid rgba(156,74,50,0.3);
        }

        .bd-rec-indicator {
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #9C4A32;
          animation: bd-pulse 1.2s ease-in-out infinite;
        }

        .bd-textarea-wrap {
          position: relative;
        }

        .bd-textarea {
          width: 100%;
          min-height: 180px;
          resize: vertical;
          font-family: 'DM Sans', sans-serif;
          font-size: 16px;
          line-height: 1.6;
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;

          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px,
              rgba(200,184,154,0.018) 4px
            ),
            var(--surface-elevated);
        }

        .bd-textarea::placeholder {
          color: var(--text-tertiary);
          font-style: italic;
        }

        .bd-textarea:focus {
          border-color: var(--accent-teal);
          box-shadow: 0 0 0 2px rgba(61,158,140,0.18);
        }

        .bd-textarea--recording {
          border-color: var(--accent-coral) !important;
          box-shadow: 0 0 0 2px rgba(196,97,74,0.18) !important;
          padding-bottom: 56px;
        }

        /* Waveform */
        .bd-waveform {
          display: block;
          width: 100%;
          height: 32px;
          margin-top: 6px;
          transition: opacity 0.3s ease;
          border-radius: 4px;
        }

        /* Mic button — absolute bottom-right of textarea */
        .bd-mic-btn {
          position: absolute;
          bottom: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1px solid var(--border-subtle);
          background: var(--surface);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s var(--spring);
        }

        .bd-mic-btn:hover:not(:disabled) {
          border-color: var(--border-emphasis);
          background: var(--surface-elevated);
          transform: scale(1.08);
        }

        .bd-mic-btn:active:not(:disabled) {
          transform: scale(0.94);
        }

        .bd-mic-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .bd-mic-btn--active {
          border-color: var(--accent-coral);
          background: rgba(196,97,74,0.12);
        }

        /* Pulsing coral recording dot */
        .bd-rec-dot {
          position: absolute;
          top: -3px;
          right: -3px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent-coral);
          animation: bd-pulse 1.2s ease-in-out infinite;
        }

        @keyframes bd-pulse {
          0%, 100% { opacity: 1;   transform: scale(1);    }
          50%       { opacity: 0.5; transform: scale(1.35); }
        }

        .bd-skeleton-wrap {
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px;
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px,
              rgba(200,184,154,0.018) 4px
            ),
            var(--surface-elevated);
          min-height: 180px;
        }

        .bd-processing-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.6875rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: var(--text-tertiary);
          margin-bottom: 16px;
          animation: bd-blink 1s ease-in-out infinite;
        }

        @keyframes bd-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.35; }
        }

        .bd-error {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: var(--accent-coral);
          margin-top: 10px;
        }

        .bd-actions {
          display: flex;
          gap: 10px;
          margin-top: 16px;
          justify-content: flex-end;
        }

        .bd-cancel {
          min-width: 88px;
        }

        .bd-submit {
          min-width: 110px;
          flex: 1;
        }

        @media (min-width: 640px) {
          .bd-textarea {
            min-height: 200px;
          }
          .bd-submit {
            flex: unset;
            min-width: 130px;
          }
        }

        @keyframes bd-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes bd-slide-up {
          from { transform: translateY(24px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }

        @keyframes bd-scale-in {
          from { transform: scale(0.96) translateY(8px); opacity: 0; }
          to   { transform: scale(1)    translateY(0);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}
