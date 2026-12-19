'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Info,
  Volume2,
  Loader2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import type { SpeakingFeedback } from '@/lib/ai';
import type { GeneratedSpeakingTask, SpeakingFormatType } from '@/lib/assessment-generators';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SEEN_SPEAKING_KEY = 'penta_speaking_seen_topics_v1';

const INITIAL_SPEAKING_PROMPTS: GeneratedSpeakingTask[] = [
  {
    id: 'ielts-p1-init',
    exam: 'IELTS',
    format: 'ielts_part1',
    partLabel: 'IELTS Speaking Part 1 • Introduction & Interview (4–5 mins)',
    title: 'Everyday Routine, Reading & Quiet Spaces',
    prompt:
      'Answer all four British Council Part 1 examiner questions naturally in 2–4 sentences each.',
    bulletPoints: [
      '1. Do you prefer studying or working in the morning or late at night? Why?',
      '2. Where do you usually go when you want a quiet place to concentrate?',
      '3. Has the way you read books or news changed over the past few years?',
      '4. Do you think libraries will still be important for students in the future?',
    ],
    targetSeconds: 75,
    topicId: 'sp-p1-study-routine',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'ielts-p2-init',
    exam: 'IELTS',
    format: 'ielts_part2',
    partLabel: 'IELTS Speaking Part 2 • Official Cue Card (1 min prep • 1–2 min talk)',
    title: 'Describe a Subject You Enjoyed Studying',
    prompt:
      'Describe a subject you enjoyed studying at school or university. Aim to speak continuously for 1.5 to 2 minutes covering all points below.',
    bulletPoints: [
      'What the subject was and when you studied it',
      'Who taught it and how lessons were delivered',
      'What key ideas or skills you learned',
      'And explain why it inspired you.',
    ],
    followUpQuestion: 'Rounding question: Would you like to study this subject further at university?',
    targetSeconds: 110,
    topicId: 'sp-p2-subject-init',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'ielts-p3-init',
    exam: 'IELTS',
    format: 'ielts_part3',
    partLabel: 'IELTS Speaking Part 3 • Two-Way Abstract Discussion (4–5 mins)',
    title: 'International Education & Global Careers',
    prompt:
      'Discuss these three British Council Part 3 examiner questions with clear reasoning and examples.',
    bulletPoints: [
      '1. How can studying in another country change a young person’s career prospects and worldview?',
      '2. What practical challenges should international students prepare for before leaving home?',
      '3. Do universities benefit as much from international students as students benefit from studying abroad?',
    ],
    targetSeconds: 100,
    topicId: 'sp-p3-intl-ed-init',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'pte-sp-init',
    exam: 'PTE',
    format: 'pte_speaking',
    partLabel: 'PTE Academic Speaking • Read Aloud & Oral Fluency (40–60 secs)',
    title: 'Read Aloud: Geothermal Energy and Urban District Heating',
    prompt:
      'Read the academic paragraph below aloud clearly at a steady, natural pace, then add one sentence in your own words summarising its main idea.',
    readAloudParagraph:
      'Beneath the surface of tectonically active regions, naturally heated underground water reservoirs offer a remarkably steady source of low-carbon energy. Unlike solar arrays or wind turbines, whose output fluctuates with cloud cover and seasonal gusts, geothermal district heating networks circulate warmth continuously through insulated pipes to thousands of homes and university buildings, cutting winter fossil-fuel demand substantially.',
    targetSeconds: 45,
    topicId: 'sp-pte-geothermal',
    generatedBy: 'built_in_engine',
  },
];

const SPEAKING_FORMATS: Array<{ value: SpeakingFormatType; label: string; sub: string }> = [
  { value: 'ielts_part1', label: 'IELTS Part 1', sub: 'Examiner Interview' },
  { value: 'ielts_part2', label: 'IELTS Part 2', sub: '2-Min Cue Card' },
  { value: 'ielts_part3', label: 'IELTS Part 3', sub: 'Abstract Discussion' },
  { value: 'pte_speaking', label: 'PTE Read Aloud', sub: 'New Paragraph • 45s' },
];

function readSeenSpeaking(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_SPEAKING_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function appendSeenSpeaking(topic: string): void {
  if (typeof window === 'undefined' || !topic.trim()) return;
  try {
    const set = new Set(readSeenSpeaking());
    set.add(topic.trim());
    window.localStorage.setItem(SEEN_SPEAKING_KEY, JSON.stringify(Array.from(set).slice(-60)));
  } catch {
    // ignore
  }
}

export function SpeakingPracticeClient() {
  const [prompts, setPrompts] = useState<GeneratedSpeakingTask[]>(INITIAL_SPEAKING_PROMPTS);
  const [selectedId, setSelectedId] = useState(INITIAL_SPEAKING_PROMPTS[1].id);
  const [genFormat, setGenFormat] = useState<SpeakingFormatType>('ielts_part2');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');

  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualTranscript, setManualTranscript] = useState('');
  const [micError, setMicError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [returnedTranscript, setReturnedTranscript] = useState('');
  const [feedback, setFeedback] = useState<SpeakingFeedback | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const chunksRef = useRef<Blob[]>([]);

  const activePrompt = prompts.find((p) => p.id === selectedId) || prompts[0];

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, [audioUrl]);

  async function handleGenerateNewTask(overrideFormat?: SpeakingFormatType) {
    if (generating || recording) return;
    const formatToUse = overrideFormat || genFormat;
    setGenerating(true);
    setGenError('');
    setError('');
    try {
      const seen_topics = Array.from(
        new Set([...readSeenSpeaking(), ...prompts.map((p) => p.topicId)])
      );
      const res = await fetch('/api/student-corner/speaking/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: formatToUse, seen_topics }),
      });
      const data = (await res.json()) as { task?: GeneratedSpeakingTask; error?: string };
      if (!res.ok || !data.task) {
        setGenError(data.error || 'Could not generate a new speaking test right now.');
        return;
      }
      appendSeenSpeaking(data.task.topicId);
      setPrompts((prev) => [data.task!, ...prev].slice(0, 8));
      setSelectedId(data.task.id);
      setAudioBlob(null);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl('');
      setSeconds(0);
      setLiveTranscript('');
      setManualTranscript('');
      finalTranscriptRef.current = '';
      setReturnedTranscript('');
      setFeedback(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setGenError('Network error while generating a new speaking test.');
    } finally {
      setGenerating(false);
    }
  }

  async function startRecording() {
    setMicError('');
    setError('');
    setFeedback(null);
    setReturnedTranscript('');
    setLiveTranscript('');
    finalTranscriptRef.current = '';

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError(
        'Your browser does not support microphone recording. You can still type or paste your spoken response below for evaluation.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setAudioBlob(blob);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      setSeconds(0);
      setAudioBlob(null);
      recorder.start();
      setRecording(true);

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';
          rec.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              if (res.isFinal) {
                finalTranscriptRef.current += `${res[0].transcript} `;
              } else {
                interim += res[0].transcript;
              }
            }
            const combined = `${finalTranscriptRef.current}${interim}`.trim();
            setLiveTranscript(combined);
            setManualTranscript(combined);
          };
          rec.onerror = () => {
            // Non-fatal: audio recording still continues
          };
          recognitionRef.current = rec;
          rec.start();
        } catch {
          // Non-fatal
        }
      }
    } catch {
      setMicError(
        'Microphone permission was denied or no microphone was detected. Allow microphone access in your browser, or type your spoken answer below instead.'
      );
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setRecording(false);
  }

  async function handleEvaluate() {
    setError('');
    setSubmitting(true);
    const transcriptToSend = (manualTranscript || liveTranscript).trim();
    const fullPromptText = [
      activePrompt.prompt,
      ...(activePrompt.bulletPoints ?? []),
      activePrompt.readAloudParagraph ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    try {
      let res: Response;
      if (audioBlob) {
        const form = new FormData();
        form.append('audio', audioBlob, 'speaking-practice.webm');
        form.append('exam_type', activePrompt.exam);
        form.append('prompt_title', activePrompt.title);
        form.append('prompt_text', fullPromptText);
        form.append('transcript', transcriptToSend);
        form.append('duration_seconds', String(seconds));
        res = await fetch('/api/student-corner/speaking', { method: 'POST', body: form });
      } else {
        res = await fetch('/api/student-corner/speaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            exam_type: activePrompt.exam,
            prompt_title: activePrompt.title,
            prompt_text: fullPromptText,
            transcript: transcriptToSend,
            duration_seconds: seconds,
          }),
        });
      }

      const data = (await res.json()) as {
        transcript?: string;
        feedback?: SpeakingFeedback;
        error?: string;
      };
      if (!res.ok || !data.feedback) {
        setError(data.error || 'Could not evaluate your speaking response.');
        return;
      }
      appendSeenSpeaking(activePrompt.topicId);
      setReturnedTranscript(data.transcript || transcriptToSend);
      setFeedback(data.feedback);
    } catch {
      setError('Network error while submitting your speaking practice.');
    } finally {
      setSubmitting(false);
    }
  }

  const effectiveTranscript = (manualTranscript || liveTranscript).trim();

  return (
    <div className="space-y-8">
      {/* Unlimited Unique AI Speaking Test Generator */}
      <div className="rounded-2xl border border-gold-300 bg-gradient-to-br from-navy-800 via-navy-700 to-navy-800 p-6 text-white shadow-lg sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/40">
          <Sparkles className="h-3.5 w-3.5" /> Unlimited Unique Speaking Assessments
        </span>
        <h2 className="mt-2.5 text-xl font-semibold text-white sm:text-2xl">
          Generate a Brand-New British Council IELTS or PTE Speaking Test
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-navy-100 sm:text-sm">
          Create fresh IELTS Part 1 examiner interviews, Part 2 official 2-minute cue cards, Part 3
          abstract discussions, or PTE Read Aloud academic paragraphs — with new topics every time.
        </p>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SPEAKING_FORMATS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGenFormat(opt.value)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                genFormat === opt.value
                  ? 'border-gold-400 bg-white/15 ring-2 ring-gold-400/40'
                  : 'border-white/15 bg-white/5 hover:bg-white/10'
              }`}
            >
              <p className="text-xs font-bold text-white">{opt.label}</p>
              <p className="mt-0.5 text-[11px] text-gold-300">{opt.sub}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-navy-200">
            Free guest access • Live voice transcription &amp; instant fluency analysis
          </p>
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            hue={0}
            saturation={1}
            brightness={1}
            size="sm"
            type="button"
            onClick={() => handleGenerateNewTask()}
            disabled={generating || recording}
            leadingIcon={
              generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )
            }
            showIcon={!generating}
          >
            {generating ? 'Generating Fresh Speaking Test…' : 'Generate New Unique Speaking Test'}
          </RectangleButtons>
        </div>

        {genError && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-2.5 text-xs text-red-100">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{genError}</span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Prompt & Recorder */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">1. Active Speaking Cue Card</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {prompts.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setFeedback(null);
                  }}
                  className={`rounded-xl border p-3 text-left transition ${
                    selectedId === p.id
                      ? 'border-navy-700 bg-navy-50 ring-1 ring-navy-700/20'
                      : 'border-navy-100 bg-offwhite hover:border-navy-300'
                  }`}
                >
                  <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-900">
                    {p.exam}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-navy-800">
                    {p.title}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-navy-100 bg-offwhite p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                {activePrompt.partLabel}
              </p>
              <h3 className="mt-1 text-base font-semibold text-navy-800">{activePrompt.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{activePrompt.prompt}</p>

              {activePrompt.bulletPoints && activePrompt.bulletPoints.length > 0 && (
                <ul className="mt-3 space-y-1.5 rounded-xl border border-navy-100 bg-white p-3.5 text-sm text-navy-900">
                  {activePrompt.bulletPoints.map((bp, i) => (
                    <li key={i} className="leading-relaxed">
                      {bp.match(/^\d+\./) ? bp : `• ${bp}`}
                    </li>
                  ))}
                </ul>
              )}

              {activePrompt.followUpQuestion && (
                <p className="mt-2.5 text-xs font-medium italic text-navy-700">
                  {activePrompt.followUpQuestion}
                </p>
              )}

              {activePrompt.readAloudParagraph && (
                <div className="mt-3 rounded-xl border border-navy-200 bg-white p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-700">
                    <FileText className="h-3.5 w-3.5 text-gold-600" /> Read Aloud Passage
                  </p>
                  <p className="text-sm leading-relaxed text-charcoal">
                    {activePrompt.readAloudParagraph}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">2. Record Your Spoken Answer</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Click Start Recording and speak clearly into your microphone. Chrome and Edge
              automatically transcribe your voice live while recording.
            </p>

            {micError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4">
              {!recording ? (
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="navy"
                  size="md"
                  type="button"
                  onClick={startRecording}
                  leadingIcon={<Mic className="h-4 w-4 text-gold-400" />}
                >
                  {audioBlob ? 'Record Again' : 'Start Recording'}
                </RectangleButtons>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-700"
                >
                  <Square className="h-4 w-4" />
                  Stop Recording ({seconds}s)
                </button>
              )}

              {recording && (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
                  Listening &amp; transcribing…
                </span>
              )}
            </div>

            {audioUrl && !recording && (
              <div className="mt-4 rounded-xl bg-offwhite p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                  <Volume2 className="h-4 w-4 text-gold-600" />
                  Your Recording ({seconds}s)
                </p>
                <audio controls src={audioUrl} className="w-full" />
              </div>
            )}

            <div className="mt-5 border-t border-navy-50 pt-4">
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Captured Speech Transcript (You can also edit or type your response here)
              </label>
              <textarea
                rows={4}
                value={manualTranscript}
                onChange={(e) => setManualTranscript(e.target.value)}
                placeholder="Your live speech transcript appears here as you speak — or type your response manually…"
                className="w-full rounded-xl border border-input bg-offwhite p-3 text-sm"
              />
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {effectiveTranscript
                  ? `${effectiveTranscript.split(/\s+/).filter(Boolean).length} words captured`
                  : 'Record or type at least 15 characters'}
              </p>
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="md"
                type="button"
                onClick={handleEvaluate}
                disabled={submitting || recording || (!audioBlob && effectiveTranscript.length < 15)}
                leadingIcon={<Sparkles className="h-4 w-4" />}
              >
                {submitting ? 'Evaluating Speaking…' : 'Evaluate Speaking'}
              </RectangleButtons>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-navy-100 bg-white p-5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
            <div>
              <strong className="text-navy-700">Speaking Evaluation Limitations:</strong> Automated
              speech-to-text transcription and analysis give useful practice estimates on fluency,
              vocabulary, grammar and structure, but cannot fully measure acoustic pronunciation,
              stress or accent clarity like a certified human examiner.
            </div>
          </div>
        </div>

        {/* Right: Evaluation Output */}
        <div className="lg:col-span-5">
          {feedback ? (
            <div className="space-y-5 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <div className="rounded-xl bg-navy-700 p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                  Speaking Practice Estimate
                </p>
                <p className="mt-1 text-2xl font-bold text-white">{feedback.estimated_score}</p>
                <p className="mt-2 text-xs text-navy-100">{feedback.summary}</p>
                <p className="mt-3 rounded-lg bg-navy-800/80 px-3 py-2 text-[11px] text-gold-200">
                  {feedback.disclaimer}
                </p>
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  hue={0}
                  saturation={1}
                  brightness={1}
                  size="sm"
                  fullWidth
                  type="button"
                  onClick={() => handleGenerateNewTask(activePrompt.format)}
                  disabled={generating}
                  className="mt-4"
                  leadingIcon={
                    generating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )
                  }
                  showIcon={!generating}
                >
                  {generating ? 'Generating Next Cue Card…' : 'Generate Next Different Speaking Test'}
                </RectangleButtons>
              </div>

              {returnedTranscript && (
                <div className="rounded-xl bg-offwhite p-4">
                  <p className="text-xs font-semibold text-navy-700">Transcribed Response</p>
                  <p className="mt-1.5 text-xs italic leading-relaxed text-charcoal">
                    &ldquo;{returnedTranscript}&rdquo;
                  </p>
                </div>
              )}

              {feedback.limitations_note && (
                <p className="rounded-xl border border-gold-200 bg-gold-50 p-3 text-xs text-navy-800">
                  {feedback.limitations_note}
                </p>
              )}

              {feedback.criteria?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-navy-700">Speaking Criteria</h3>
                  {feedback.criteria.map((c, i) => (
                    <div key={i} className="rounded-xl bg-offwhite p-3.5">
                      <div className="flex justify-between text-xs font-semibold text-navy-800">
                        <span>{c.name}</span>
                        <span className="text-gold-700">{c.score}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{c.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {feedback.strengths?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Strengths
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-charcoal">
                    {feedback.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.grammar_and_vocabulary_tips?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-navy-700">
                    Grammar &amp; Vocabulary Tips
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-charcoal">
                    {feedback.grammar_and_vocabulary_tips.map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.fluency_and_delivery_tips?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-navy-700">
                    Fluency &amp; Delivery Tips
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-charcoal">
                    {feedback.fluency_and_delivery_tips.map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center">
              <Mic className="mx-auto h-10 w-10 text-navy-300" />
              <h3 className="mt-4 text-lg font-semibold text-navy-700">
                Speaking Feedback Appears Here
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Generate a fresh IELTS Part 1, Part 2 Cue Card, Part 3 Discussion or PTE Read Aloud
                test above, record your response, and receive instant fluency, vocabulary and
                grammar feedback.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
