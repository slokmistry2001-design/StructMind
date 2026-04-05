'use client';

import { useEffect, useRef, useState } from 'react';
import BrainDumpSkeleton from './BrainDumpSkeleton';
import BrainDumpConfirm from './BrainDumpConfirm';
import { IconMic } from '@/components/ui/Icons';
import { type ParsedDump, type ConfirmItem } from '@/types/brainDump';
import { saveBrainDump } from '@/lib/actions/saveBrainDump';

const PLACEHOLDERS = [
  'Went to gym, benched 185 for 3 sets of 5...',
  'Read 30 pages of Psychology of Money...',
  'Spent $40 on groceries, $12 on coffee...',
  'Had a great convo with Marcus about the deal...',
  'Finished chapter 4, feeling good about the exam...',
  'Ran 5k, legs are sore, slept 7 hours last night...',
];

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess?: (message: string) => void;
}

export default function BrainDumpModal({ isOpen, onClose, onSaveSuccess }: BrainDumpModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'input' | 'confirm'>('input');
  const [parsed, setParsed] = useState<ParsedDump | null>(null);
  const [rawText, setRawText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  // Voice recording — MediaRecorder + Whisper primary, Web Speech API fallback
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const isRecordingRef = useRef(false);
  const textRef = useRef(''); // mirrors text for async callbacks
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  // Web Speech fallback
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const baseTextRef = useRef('');

  useEffect(() => { textRef.current = text; }, [text]);

  // Cycle placeholder while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const t = setInterval(() => {
      setPlaceholderIdx(i => (i + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(t);
  }, [isOpen]);

  async function startRecording() {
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

      // Silence detection — stop after 30s of low audio
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let silenceStart: number | null = null;

      const checkSilence = () => {
        if (!isRecordingRef.current) { audioCtx.close(); return; }
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        if (avg < 5) {
          if (silenceStart === null) silenceStart = Date.now();
          else if (Date.now() - silenceStart > 30_000) { stopRecording(); audioCtx.close(); return; }
        } else {
          silenceStart = null;
        }
        requestAnimationFrame(checkSilence);
      };
      requestAnimationFrame(checkSilence);

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      isRecordingRef.current = true;
      setIsRecording(true);
    } catch {
      // Mic denied or MediaRecorder unavailable — fall back to Web Speech
      startWebSpeech();
    }
  }

  function stopRecording() {
    isRecordingRef.current = false;
    setIsRecording(false);
    if (mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current?.stop();
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    recognitionRef.current?.stop();
    recognitionRef.current = null;
  }

  async function sendToWhisper(blob: Blob, mimeType: string) {
    setIsTranscribing(true);
    try {
      const ext = mimeType.includes('mp4') ? 'm4a' : 'webm';
      const form = new FormData();
      form.append('audio', new File([blob], `recording.${ext}`, { type: mimeType }));
      const res = await fetch('/api/transcribe', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Transcription failed');
      const { transcript } = await res.json() as { transcript: string };
      if (transcript?.trim()) {
        setText(prev => prev ? prev.trimEnd() + ' ' + transcript.trim() : transcript.trim());
      }
    } catch {
      // Whisper failed — fall back to Web Speech
      startWebSpeech();
    } finally {
      setIsTranscribing(false);
    }
  }

  function startWebSpeech() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    baseTextRef.current = textRef.current;

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      let transcript = '';
      for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      const base = baseTextRef.current;
      setText(base ? base.trimEnd() + ' ' + transcript : transcript);
      let finals = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) finals += e.results[i][0].transcript;
      }
      if (finals) baseTextRef.current = base ? base.trimEnd() + ' ' + finals : finals;
    };
    recognition.onerror = (e: { error: string }) => {
      if (e.error !== 'aborted' && e.error !== 'no-speech') {
        isRecordingRef.current = false;
        setIsRecording(false);
      }
    };
    recognition.onend = () => {
      if (isRecordingRef.current) {
        try { recognition.start(); } catch { /* already started */ }
      } else {
        recognitionRef.current = null;
      }
    };
    recognitionRef.current = recognition;
    isRecordingRef.current = true;
    setIsRecording(true);
    recognition.start();
  }

  function handleMicToggle() {
    if (isRecording || isTranscribing) {
      stopRecording();
      setIsTranscribing(false);
    } else {
      startRecording();
    }
  }

  async function handleSubmit() {
    if (!text.trim() || isProcessing) return;
    if (isRecordingRef.current) stopRecording();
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
      setIsTranscribing(false);
      setText('');
      setIsProcessing(false);
      setError(null);
      setView('input');
      setParsed(null);
      setRawText('');
      setIsSaving(false);
      setSaveError(null);
      setPlaceholderIdx(0);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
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
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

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

            {/* Textarea or skeleton */}
            {isProcessing ? (
              <div className="bd-skeleton-wrap">
                <p className="bd-processing-label">Parsing your dump...</p>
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
                <button
                  className={`bd-mic-btn${(isRecording || isTranscribing) ? ' bd-mic-btn--active' : ''}`}
                  type="button"
                  onClick={handleMicToggle}
                  aria-label={isRecording ? 'Stop recording' : isTranscribing ? 'Transcribing...' : 'Record voice input'}
                  title={isRecording ? 'Tap to stop' : isTranscribing ? 'Transcribing with Whisper...' : 'Record voice (Whisper AI)'}
                >
                  {(isRecording || isTranscribing) && <span className="bd-rec-dot" aria-hidden="true" />}
                  <IconMic size={15} color={(isRecording || isTranscribing) ? 'var(--accent-coral)' : 'var(--text-tertiary)'} />
                </button>
                {isTranscribing && (
                  <p className="bd-transcribing-label">Transcribing...</p>
                )}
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
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                className="btn-primary bd-submit"
                type="button"
                onClick={handleSubmit}
                disabled={!text.trim() || isProcessing}
              >
                Dump It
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

        /* Mobile: full-width sheet from bottom */
        .bd-panel {
          width: 100%;
          max-height: 92dvh;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 16px 16px 0 0;
          padding: 24px 20px 32px;

          /* Linen texture + surface background — mirrors .card */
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

        /* Desktop: centered modal */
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

        .bd-textarea-wrap {
          position: relative;
        }

        .bd-textarea {
          width: 100%;
          min-height: 180px;
          resize: vertical;
          font-family: 'DM Sans', sans-serif;
          font-size: 16px; /* 16px minimum — prevents iOS auto-zoom */
          line-height: 1.6;
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;

          /* Linen texture on textarea */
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
          padding-bottom: 44px; /* room for mic button */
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
          gap: 0;
        }

        .bd-mic-btn:hover {
          border-color: var(--border-emphasis);
          background: var(--surface-elevated);
          transform: scale(1.08);
        }

        .bd-mic-btn:active {
          transform: scale(0.94);
        }

        .bd-mic-btn--active {
          border-color: var(--accent-coral);
          background: rgba(196,97,74,0.12);
          gap: 0;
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

        .bd-transcribing-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.6875rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: var(--accent-coral);
          margin-top: 8px;
          animation: bd-blink 1s ease-in-out infinite;
        }

        @keyframes bd-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.35; }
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
