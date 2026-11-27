import React, { useEffect, useRef, useState } from 'react';
import { DomainId } from '../types';
import { getDomainById } from '../data/domains';
import { useLanguage } from '../i18n/LanguageContext';
import { isStandaloneHtmlMode } from '../utils/runtimeEnv';

interface ImportantQuestionScreenProps {
  selectedDomainId: DomainId;
  initialAnswer: string;
  initialVoiceUsed?: boolean;
  onSubmitDirect: (answer: string, voiceUsed: boolean) => void;
  onOpenReview: (answer: string, voiceUsed: boolean) => void;
  onBack: () => void;
}

type VoiceStatus = 'idle' | 'recording' | 'transcribing' | 'ready' | 'error';

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

export const ImportantQuestionScreen: React.FC<ImportantQuestionScreenProps> = ({
  selectedDomainId,
  initialAnswer,
  initialVoiceUsed = false,
  onSubmitDirect,
  onOpenReview,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const [answer, setAnswer] = useState<string>(initialAnswer || '');
  const [voiceUsed, setVoiceUsed] = useState<boolean>(initialVoiceUsed);

  // Voice recording & transcription state (audio stays strictly in-memory and is never persisted)
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceMessage, setVoiceMessage] = useState<string>('');
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [recordedDuration, setRecordedDuration] = useState<number>(0);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const liveSpeechTranscriptRef = useRef<string>('');

  const domainInfo = getDomainById(selectedDomainId);
  const localizedDomainTitle =
    t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
      ? t(`domain.${selectedDomainId}`)
      : domainInfo?.title || '';

  const cleanupTemporaryAudio = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      recognitionRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupTemporaryAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const appendTranscriptToText = (transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;
    setVoiceUsed(true);
    setAnswer((prev) => (prev.trim() ? `${prev.trim()} ${clean}` : clean));
  };

  const standaloneMode = isStandaloneHtmlMode();

  const transcribeRecording = async (blob: Blob, mimeType: string) => {
    setVoiceStatus('transcribing');
    setVoiceMessage(t('q11.transcribing'));

    if (!standaloneMode) {
      try {
        const audioBase64 = await blobToBase64(blob);
        const response = await fetch('/api/transcribe-audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType,
            language: language === 'te' || language === 'hi' || language === 'ur' ? language : 'en',
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data?.transcript && String(data.transcript).trim().length > 0) {
            appendTranscriptToText(String(data.transcript));
            setVoiceStatus('ready');
            setVoiceMessage(t('q11.transcribe_success'));
            return;
          }
        }
      } catch {
        // Fall through to live browser speech-recognition transcript if captured
      }
    }

    // Automatic fallback: use browser Web Speech API transcript if captured during recording
    const fallbackTranscript = liveSpeechTranscriptRef.current.trim();
    if (fallbackTranscript) {
      appendTranscriptToText(fallbackTranscript);
      setVoiceStatus('ready');
      setVoiceMessage(t('q11.transcribe_success'));
      return;
    }

    setVoiceStatus('error');
    setVoiceMessage(standaloneMode ? t('standalone.transcribe_notice') : t('q11.transcribe_error'));
  };

  const handleStartRecording = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceStatus('error');
      setVoiceMessage(t('q11.mic_unsupported'));
      return;
    }

    // Revoke any prior temporary playback blob before starting a fresh recording
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      setIsPlayingPreview(false);
    }

    liveSpeechTranscriptRef.current = '';
    chunksRef.current = [];
    setRecordingSeconds(0);
    setRecordedDuration(0);
    setVoiceMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const supportedMime =
        preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) || 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType: supportedMime });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            // Ignore
          }
          recognitionRef.current = null;
        }

        const audioBlob = new Blob(chunksRef.current, { type: supportedMime });
        chunksRef.current = [];

        if (audioBlob.size > 0) {
          const previewUrl = URL.createObjectURL(audioBlob);
          setAudioPreviewUrl(previewUrl);
          transcribeRecording(audioBlob, supportedMime);
        } else {
          setVoiceStatus('idle');
        }
      };

      // Also start optional browser SpeechRecognition in parallel as an automatic offline fallback
      const SpeechRecognitionCtor =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognitionCtor) {
        try {
          const recognition = new SpeechRecognitionCtor();
          recognition.lang = language === 'te' ? 'te-IN' : 'en-IN';
          recognition.continuous = true;
          recognition.interimResults = false;
          recognition.onresult = (event: any) => {
            let captured = '';
            for (let i = 0; i < event.results.length; i++) {
              if (event.results[i].isFinal && event.results[i][0]?.transcript) {
                captured += `${event.results[i][0].transcript} `;
              }
            }
            liveSpeechTranscriptRef.current = captured.trim();
          };
          recognition.onerror = () => {
            // Silently ignore fallback speech errors; primary transcription uses server endpoint
          };
          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          recognitionRef.current = null;
        }
      }

      recorder.start();
      setVoiceStatus('recording');

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setRecordingSeconds(elapsed);
        // Auto-stop at 90 seconds to keep payloads crisp & lightweight
        if (elapsed >= 90 && mediaRecorderRef.current?.state === 'recording') {
          setRecordedDuration(elapsed);
          mediaRecorderRef.current.stop();
        }
      }, 250);
    } catch {
      setVoiceStatus('error');
      setVoiceMessage(t('q11.mic_denied'));
    }
  };

  const handleStopRecording = () => {
    setRecordedDuration(Math.max(1, recordingSeconds));
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleTogglePlayback = () => {
    if (!audioPreviewUrl) return;

    if (isPlayingPreview && audioElementRef.current) {
      audioElementRef.current.pause();
      setIsPlayingPreview(false);
      return;
    }

    const audio = new Audio(audioPreviewUrl);
    audioElementRef.current = audio;
    audio.onended = () => setIsPlayingPreview(false);
    audio.play().catch(() => setIsPlayingPreview(false));
    setIsPlayingPreview(true);
  };

  const handleReRecord = () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      setIsPlayingPreview(false);
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
    setRecordedDuration(0);
    setRecordingSeconds(0);
    setVoiceStatus('idle');
    setVoiceMessage('');
    handleStartRecording();
  };

  const handleDirectSubmit = () => {
    cleanupTemporaryAudio();
    setAudioPreviewUrl(null);
    onSubmitDirect(answer.trim(), voiceUsed);
  };

  const handleReviewClick = () => {
    cleanupTemporaryAudio();
    setAudioPreviewUrl(null);
    onOpenReview(answer.trim(), voiceUsed);
  };

  const isBusy = voiceStatus === 'recording' || voiceStatus === 'transcribing';

  return (
    <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 animate-fadeIn">
      {/* Step Context */}
      <div className="mb-4 flex items-center justify-between gap-2 text-xs font-semibold text-[#006879]">
        <span className="uppercase tracking-wider font-bold">{t('q11.step_label')}</span>
        {localizedDomainTitle && (
          <span className="text-[#556063] truncate">{localizedDomainTitle}</span>
        )}
      </div>

      {/* Main Question 11 Heading */}
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 leading-snug tracking-tight">
        {t('q11.title')}
      </h1>
      <p className="text-sm sm:text-base text-[#3d494c] mb-6 leading-relaxed">
        {t('q11.subtitle')}
      </p>

      {/* Main Input Card: Editable Text + Voice Recording */}
      <section className="bg-white rounded-3xl p-5 sm:p-7 shadow-[0_6px_28px_rgba(29,178,199,0.08)] border border-[#FCCD9C] space-y-5">
        {/* Editable Text Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="q11-additional-input"
              className="text-xs font-bold text-[#006879] uppercase tracking-wider"
            >
              {t('q11.text_label')}
            </label>
            <span className="text-xs text-[#6d797d]">
              {t('concern.char_count', { count: answer.length })}
            </span>
          </div>

          <textarea
            id="q11-additional-input"
            rows={5}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={t('q11.text_placeholder')}
            className="w-full rounded-2xl border border-[#bcc9cc] bg-[#fffaf5] p-4 text-sm sm:text-base text-[#1b1c1c] leading-relaxed focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#1DB2C7]/20 outline-none transition-all resize-y"
          />
        </div>

        {/* Voice Recording & Speech-to-Text Panel */}
        <div className="rounded-2xl bg-[#fff8f4] border border-[#FCCD9C]/80 p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1DB2C7]/15 text-[#006879] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">
                {voiceStatus === 'recording' ? 'graphic_eq' : 'mic'}
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c]">
                {t('q11.voice_title')}
              </h2>
              <p className="text-xs text-[#556063] leading-relaxed mt-0.5">
                {t('q11.voice_privacy_note')}
              </p>
            </div>
          </div>

          {standaloneMode && (
            <div className="rounded-xl bg-[#fff1e5] border border-[#FCCD9C] px-3.5 py-2.5 text-xs text-[#783d01] leading-relaxed">
              {t('standalone.voice_notice')}
            </div>
          )}

          {/* Voice Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {voiceStatus !== 'recording' ? (
              <button
                type="button"
                onClick={handleStartRecording}
                disabled={voiceStatus === 'transcribing'}
                className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-base">mic</span>
                <span>{t('q11.start_recording')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#ba1a1a] hover:bg-[#93000a] text-white font-display font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm whitespace-nowrap"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                <span>
                  {t('q11.stop_recording')} ({formatSeconds(recordingSeconds)})
                </span>
              </button>
            )}

            {/* Playback + Re-record when a recording exists in memory */}
            {audioPreviewUrl && voiceStatus !== 'recording' && (
              <>
                <button
                  type="button"
                  onClick={handleTogglePlayback}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#006879]/40 font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base">
                    {isPlayingPreview ? 'pause' : 'play_arrow'}
                  </span>
                  <span>
                    {isPlayingPreview ? t('q11.pause_recording') : t('q11.play_recording')}
                  </span>
                  {recordedDuration > 0 && (
                    <span className="text-[11px] text-[#556063] font-mono">
                      ({formatSeconds(recordedDuration)})
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReRecord}
                  disabled={voiceStatus === 'transcribing'}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-[#fff1e5] text-[#783d01] border border-[#FCCD9C] font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base">replay</span>
                  <span>{t('q11.rerecord')}</span>
                </button>
              </>
            )}
          </div>

          {/* Live Status / Transcription Feedback */}
          {voiceStatus === 'recording' && (
            <p className="text-xs font-semibold text-[#ba1a1a] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">radio_button_checked</span>
              <span>{t('q11.recording_live', { duration: formatSeconds(recordingSeconds) })}</span>
            </p>
          )}

          {voiceMessage && voiceStatus !== 'recording' && (
            <p
              role={voiceStatus === 'error' ? 'alert' : 'status'}
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                voiceStatus === 'error'
                  ? 'text-[#93000a]'
                  : voiceStatus === 'ready'
                    ? 'text-[#003927]'
                    : 'text-[#006879]'
              }`}
            >
              <span className="material-symbols-outlined text-base shrink-0">
                {voiceStatus === 'transcribing'
                  ? 'sync'
                  : voiceStatus === 'ready'
                    ? 'check_circle'
                    : 'info'}
              </span>
              <span>{voiceMessage}</span>
            </p>
          )}
        </div>
      </section>

      {/* Action Bar: Back + Optional Review + Primary Submit */}
      <div className="mt-6 space-y-3">
        <p className="text-xs text-[#556063] text-center sm:text-right">
          {t('q11.review_hint')}
        </p>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-5 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.previous')}</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Optional Review Action */}
            <button
              type="button"
              onClick={handleReviewClick}
              disabled={isBusy}
              className="min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border-2 border-[#006879] font-display font-semibold text-sm sm:text-base transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg">fact_check</span>
              <span>{t('btn.review_answers')}</span>
            </button>

            {/* Primary Direct Submit Action */}
            <button
              type="button"
              onClick={handleDirectSubmit}
              disabled={isBusy}
              className="min-h-[48px] px-8 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-sm sm:text-base shadow-md shadow-[#006879]/25 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap"
            >
              <span>{t('btn.submit_screening')}</span>
              <span className="material-symbols-outlined text-lg">check_circle</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
