import crypto from 'node:crypto';
import {
  getCourses,
  getDestinations,
  getScholarships,
  getServices,
  getSiteSettings,
  getUniversities,
} from './content';
import {
  generateBuiltInIeltsTest,
  type GeneratedTestPayload,
  type IeltsGeneratorModule,
} from './ielts-generator';
import {
  evaluateWritingLocally,
  generateBuiltInPteTest,
  generateBuiltInSpeakingTask,
  generateBuiltInWritingTask,
  type GeneratedPtePayload,
  type GeneratedSpeakingTask,
  type GeneratedWritingTask,
  type PteGeneratorModule,
  type SpeakingFormatType,
  type WritingFormatType,
} from './assessment-generators';
import type { MockTestQuestion, MockTestSection } from './types';

export function hasOpenAiKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 10);
}

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function isAiConfigured(): boolean {
  return hasOpenAiKey() || hasGeminiKey();
}

function getOpenAiModel(): string {
  return process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
}

function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
}

async function callGeminiChat(params: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const systemParts = params.messages
    .filter((m) => m.role === 'system')
    .map((m) => ({ text: m.content }));
  const contents = params.messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${getGeminiModel()}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(systemParts.length > 0 ? { systemInstruction: { parts: systemParts } } : {}),
        contents,
        generationConfig: {
          temperature: params.temperature ?? 0.3,
          maxOutputTokens: params.maxTokens ?? 1100,
          ...(params.jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Gemini service returned status ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
}

async function callOpenAiChat(params: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  if (!hasOpenAiKey() && hasGeminiKey()) {
    return callGeminiChat(params);
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: getOpenAiModel(),
      messages: params.messages,
      temperature: params.temperature ?? 0.3,
      max_tokens: params.maxTokens ?? 1100,
      ...(params.jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`AI service returned status ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

export interface WritingFeedback {
  estimated_score: string;
  disclaimer: string;
  summary: string;
  criteria: Array<{ name: string; score: string; comment: string }>;
  strengths: string[];
  grammar_suggestions: Array<{ issue: string; suggestion: string }>;
  vocabulary_suggestions: Array<{ original: string; upgraded: string; reason: string }>;
  improvements: string[];
}

export async function evaluateWritingSubmission(params: {
  examType: 'IELTS' | 'PTE';
  taskType: string;
  promptText: string;
  responseText: string;
}): Promise<WritingFeedback> {
  const scale =
    params.examType === 'IELTS'
      ? 'IELTS Band scale (e.g. "Estimated Band 6.5")'
      : 'PTE Academic 10–90 scale (e.g. "Estimated 64 / 90")';

  const systemPrompt = `You are a supportive, accurate ${params.examType} academic writing practice tutor for PENTA Foreign Education.
Evaluate the student's writing honestly and constructively.
Always treat scores as unofficial practice estimates on the ${scale}.
Return ONLY valid JSON matching this exact structure:
{
  "estimated_score": "string (must start with 'Estimated')",
  "disclaimer": "Practice estimate only — not an official ${params.examType} exam score.",
  "summary": "2-3 sentence overall evaluation",
  "criteria": [
    { "name": "Task Response / Content", "score": "string", "comment": "string" },
    { "name": "Coherence & Cohesion", "score": "string", "comment": "string" },
    { "name": "Lexical Resource / Vocabulary", "score": "string", "comment": "string" },
    { "name": "Grammatical Range & Accuracy", "score": "string", "comment": "string" }
  ],
  "strengths": ["string"],
  "grammar_suggestions": [{ "issue": "short quoted phrase", "suggestion": "corrected version & why" }],
  "vocabulary_suggestions": [{ "original": "word/phrase", "upgraded": "academic alternative", "reason": "brief reason" }],
  "improvements": ["concrete next step"]
}`;

  const raw = await callOpenAiChat({
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Task Type: ${params.taskType}\nPrompt: ${params.promptText}\n\nStudent Response:\n${params.responseText}`,
      },
    ],
    jsonMode: true,
    temperature: 0.25,
    maxTokens: 1200,
  });

  const parsed = JSON.parse(raw) as WritingFeedback;
  return {
    ...parsed,
    disclaimer: `Practice estimate only — not an official ${params.examType} examination score.`,
  };
}

export async function transcribeSpeakingAudio(
  file: Blob,
  fileName: string
): Promise<string> {
  if (hasOpenAiKey()) {
    const apiKey = process.env.OPENAI_API_KEY!.trim();
    const form = new FormData();
    form.append('file', file, fileName || 'speaking.webm');
    form.append('model', 'whisper-1');
    form.append('language', 'en');

    const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: form,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Audio transcription failed (${res.status}): ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as { text?: string };
    return data.text?.trim() ?? '';
  }

  if (hasGeminiKey()) {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString('base64');
    const mimeType = file.type || 'audio/webm';

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${getGeminiModel()}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType, data: base64 } },
                { text: 'Transcribe this spoken English audio accurately. Return ONLY the plain transcript text without extra commentary.' },
              ],
            },
          ],
          generationConfig: { temperature: 0.1, maxOutputTokens: 1000 },
        }),
      }
    );

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Gemini audio transcription failed (${res.status}): ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
  }

  throw new Error('No server transcription API key is configured');
}

export interface SpeakingFeedback {
  estimated_score: string;
  disclaimer: string;
  limitations_note: string;
  summary: string;
  criteria: Array<{ name: string; score: string; comment: string }>;
  strengths: string[];
  grammar_and_vocabulary_tips: string[];
  fluency_and_delivery_tips: string[];
}

/**
 * Built-in local linguistic speaking analyzer used when neither OPENAI_API_KEY
 * nor GEMINI_API_KEY is configured yet, so students still receive helpful
 * practice metrics on browser-transcribed or typed spoken answers.
 */
export function evaluateSpeakingLocally(params: {
  examType: 'IELTS' | 'PTE';
  transcript: string;
  durationSeconds?: number;
}): SpeakingFeedback {
  const words = params.transcript
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z'-]/g, '').toLowerCase())
    .filter(Boolean);
  const wordCount = words.length;
  const uniqueWords = new Set(words).size;
  const lexicalRatio = wordCount > 0 ? uniqueWords / wordCount : 0;

  const fillerMatches = (
    params.transcript.toLowerCase().match(/\b(um|uh|erm|like|basically|actually|you know)\b/g) || []
  ).length;

  const discourseMarkers = [
    'however',
    'furthermore',
    'moreover',
    'therefore',
    'because',
    'although',
    'firstly',
    'secondly',
    'for example',
    'in addition',
    'on the other hand',
    'overall',
    'consequently',
    'especially',
  ];
  const lower = params.transcript.toLowerCase();
  const connectorsUsed = discourseMarkers.filter((m) => lower.includes(m)).length;

  const sentences = params.transcript
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const avgSentenceLen = sentences.length > 0 ? wordCount / sentences.length : wordCount;

  const wpm =
    params.durationSeconds && params.durationSeconds >= 5
      ? Math.round((wordCount / params.durationSeconds) * 60)
      : null;

  // Compute an honest conservative heuristic score (0..100)
  let points = 45;
  if (wordCount >= 40) points += 10;
  if (wordCount >= 85) points += 10;
  if (wordCount >= 130) points += 5;
  if (lexicalRatio >= 0.55) points += 8;
  if (lexicalRatio >= 0.65) points += 5;
  if (connectorsUsed >= 1) points += 5;
  if (connectorsUsed >= 3) points += 5;
  if (wpm !== null && wpm >= 100 && wpm <= 165) points += 7;
  points -= Math.min(12, fillerMatches * 3);
  points = Math.max(35, Math.min(84, points));

  const formatScore = (pct: number) => {
    if (params.examType === 'IELTS') {
      const band = Math.round((4.0 + (pct / 100) * 4.0) * 2) / 2;
      return `Band ${band.toFixed(1)}`;
    }
    const pte = Math.round(25 + (pct / 100) * 58);
    return `${pte} / 90`;
  };

  const overallLabel = `Estimated ${formatScore(points)}`;
  const paceSummary =
    wpm !== null
      ? `Speaking pace: ~${wpm} words/min over ${params.durationSeconds}s.`
      : `Response length: ${wordCount} words.`;

  const strengths: string[] = [];
  if (wordCount >= 80) strengths.push(`Good response length (${wordCount} words) allowing you to develop ideas clearly.`);
  if (lexicalRatio >= 0.58) strengths.push(`Healthy vocabulary variety (${uniqueWords} unique words across ${wordCount} total words).`);
  if (connectorsUsed >= 2) strengths.push(`Effective use of linking phrases (${connectorsUsed} academic/cohesive connectors detected).`);
  if (fillerMatches === 0) strengths.push('Clean delivery with minimal hesitation fillers detected in the transcript.');
  if (strengths.length === 0) strengths.push('You completed a full spoken attempt — consistent timed practice builds fluency quickly.');

  const vocabTips: string[] = [];
  if (lexicalRatio < 0.58) {
    vocabTips.push('Try paraphrasing repeated nouns and adjectives with more precise academic synonyms.');
  }
  if (connectorsUsed < 2) {
    vocabTips.push('Add natural linking expressions such as "for instance", "on the other hand", "consequently", or "what stood out to me was...".');
  }
  if (avgSentenceLen < 9) {
    vocabTips.push('Combine short simple sentences using relative clauses ("which", "who") or contrast clauses ("although", "whereas").');
  }
  if (vocabTips.length === 0) {
    vocabTips.push('Continue expanding topic-specific vocabulary and idiomatic expressions for higher band descriptors.');
  }

  const fluencyTips: string[] = [];
  if (wordCount < 75) {
    fluencyTips.push('Aim to extend your answer to 100–160 words (roughly 60–90 seconds) by adding a specific example and a personal reflection.');
  }
  if (fillerMatches > 0) {
    fluencyTips.push(`Detected ${fillerMatches} filler word(s) ("um/uh/like/basically"). Pause silently for half a second instead of using fillers.`);
  }
  if (wpm !== null && wpm < 95) {
    fluencyTips.push(`Your pace (~${wpm} WPM) was slightly slow; try aiming for a steady, natural 115–150 words per minute.`);
  } else if (wpm !== null && wpm > 175) {
    fluencyTips.push(`Your pace (~${wpm} WPM) was quite fast; slowing slightly improves articulation and clarity.`);
  }
  if (fluencyTips.length === 0) {
    fluencyTips.push('Maintain a steady rhythm, stress key words clearly, and replay your audio recording to self-check intonation.');
  }

  return {
    estimated_score: overallLabel,
    disclaimer: `Unofficial practice estimate only — not an official ${params.examType} examination score.`,
    limitations_note:
      'Practice estimate based on speech transcript length, speaking pace, vocabulary variety, and linking phrases. Automated analysis cannot measure exact acoustic pronunciation, accent clarity, or intonation the way a human examiner does.',
    summary: `${paceSummary} You used ${uniqueWords} unique words and ${connectorsUsed} cohesive connector(s). Replay your audio above to review pronunciation and intonation alongside the tips below.`,
    criteria: [
      {
        name: 'Fluency & Coherence',
        score: formatScore(Math.min(85, points + (connectorsUsed >= 2 ? 4 : -4))),
        comment: `${paceSummary} ${connectorsUsed} linking phrase(s) and ${fillerMatches} filler(s) detected.`,
      },
      {
        name: 'Vocabulary & Expression',
        score: formatScore(Math.min(85, Math.round(lexicalRatio * 105))),
        comment: `${uniqueWords} unique words out of ${wordCount} (${Math.round(lexicalRatio * 100)}% lexical diversity).`,
      },
      {
        name: 'Sentence Structure & Range',
        score: formatScore(Math.min(82, avgSentenceLen >= 11 ? points + 2 : points - 5)),
        comment: `Average sentence length: ~${Math.round(avgSentenceLen)} words across ${Math.max(1, sentences.length)} sentence(s).`,
      },
      {
        name: 'Pronunciation & Delivery (Self-Check + Transcript)',
        score: formatScore(points),
        comment: 'Replay your recorded audio above to check word stress, clear endings, and natural pauses.',
      },
    ],
    strengths,
    grammar_and_vocabulary_tips: vocabTips,
    fluency_and_delivery_tips: fluencyTips,
  };
}

export async function evaluateSpeakingTranscript(params: {
  examType: 'IELTS' | 'PTE';
  promptText: string;
  transcript: string;
  durationSeconds?: number;
  hadAudioRecording: boolean;
}): Promise<SpeakingFeedback> {
  const scale =
    params.examType === 'IELTS'
      ? 'IELTS Band scale (e.g. "Estimated Band 6.5")'
      : 'PTE Academic 10–90 scale (e.g. "Estimated 62 / 90")';

  const systemPrompt = `You are a supportive ${params.examType} speaking practice coach for PENTA Foreign Education.
You are evaluating a text transcript of a student's spoken answer. Be completely transparent that transcript-based evaluation cannot directly hear acoustic pronunciation, intonation or stress, and comment on pronunciation/delivery only as general guidance or phrasing clarity.
Provide an unofficial practice estimate on the ${scale}.
Return ONLY valid JSON:
{
  "estimated_score": "string (must start with 'Estimated')",
  "disclaimer": "Practice estimate only — not an official ${params.examType} score.",
  "limitations_note": "Clear 1-2 sentence explanation that automated transcript analysis cannot measure exact acoustic pronunciation, accent clarity or intonation the way a human examiner does.",
  "summary": "2-3 sentence summary",
  "criteria": [
    { "name": "Fluency & Coherence", "score": "string", "comment": "string" },
    { "name": "Vocabulary & Expression", "score": "string", "comment": "string" },
    { "name": "Grammatical Accuracy", "score": "string", "comment": "string" },
    { "name": "Pronunciation & Delivery (Estimated from Transcript)", "score": "string", "comment": "string" }
  ],
  "strengths": ["string"],
  "grammar_and_vocabulary_tips": ["string"],
  "fluency_and_delivery_tips": ["string"]
}`;

  const wordCount = params.transcript.split(/\s+/).filter(Boolean).length;
  const paceNote =
    params.durationSeconds && params.durationSeconds > 5
      ? `Approx speaking duration: ${params.durationSeconds}s (~${Math.round((wordCount / params.durationSeconds) * 60)} words/min).`
      : `Word count: ${wordCount} words.`;

  const raw = await callOpenAiChat({
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Prompt: ${params.promptText}\nRecording source: ${params.hadAudioRecording ? 'Microphone audio transcribed on server' : 'Student transcript'}\n${paceNote}\n\nTranscript:\n${params.transcript}`,
      },
    ],
    jsonMode: true,
    temperature: 0.3,
    maxTokens: 1100,
  });

  const parsed = JSON.parse(raw) as SpeakingFeedback;
  return {
    ...parsed,
    disclaimer: `Practice estimate only — not an official ${params.examType} examination score.`,
  };
}

export async function chatWithStudyAssistant(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<{ reply: string; suggestWhatsApp: boolean }> {
  const [settings, destinations, universities, courses, scholarships, services] =
    await Promise.all([
      getSiteSettings(),
      getDestinations(),
      getUniversities(),
      getCourses(),
      getScholarships(),
      getServices(),
    ]);

  const contextLines: string[] = [
    `Company: ${settings.company_name} — ${settings.tagline}`,
    `Destinations listed on website: ${destinations.map((d) => `${d.name} (/destinations/${d.slug}): ${d.short_description}`).join(' | ')}`,
    `Services offered: ${services.map((s) => `${s.title} (/services/${s.slug}): ${s.short_description}`).join(' | ')}`,
    `Popular courses/fields: ${courses.map((c) => `${c.name} (${c.field})`).join(', ')}`,
    universities.length > 0
      ? `Universities listed (informational only, no implied partnerships): ${universities.slice(0, 30).map((u) => `${u.name}${u.destination ? ` (${u.destination.name})` : ''}`).join(', ')}`
      : 'Universities directory: currently being updated by PENTA administrators.',
    scholarships.length > 0
      ? `Scholarships listed: ${scholarships.slice(0, 20).map((s) => `${s.title} (${s.country || s.university}${s.deadline ? `, deadline ${s.deadline}` : ''})`).join('; ')}`
      : 'Scholarships directory: currently being updated; advise students to verify directly with official university sources and consult PENTA.',
  ];

  const customAdminInstructions = settings.ai_system_prompt?.trim()
    ? `\nAdditional PENTA administrator guidance:\n${settings.ai_system_prompt.trim()}\n`
    : '';

  const systemPrompt = `You are the PENTA Foreign Education AI Study Abroad Assistant helping Pakistani students and parents.

STRICT INTEGRITY RULES:
1. Ground your answers in the PENTA website information below whenever relevant.
2. NEVER invent admission requirements, tuition amounts, IELTS cut-offs, scholarship deadlines, university partnerships, or visa rules.
3. If you are not sure or if requirements depend on an individual student's academic grades, budget, or current embassy policy, state clearly that you cannot confirm exact figures and recommend speaking with a human PENTA consultant.
4. Never guarantee admission, scholarships, or visas — final decisions belong to universities and official authorities.
5. Keep replies clear, warm, structured and easy for Pakistani students and parents to read.
${customAdminInstructions}
CURRENT PENTA WEBSITE DATA:
${contextLines.join('\n')}`;

  const reply = await callOpenAiChat({
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: 0.35,
    maxTokens: 900,
  });

  const lower = `${messages[messages.length - 1]?.content ?? ''} ${reply}`.toLowerCase();
  const suggestWhatsApp =
    lower.includes('consultant') ||
    lower.includes('whatsapp') ||
    lower.includes('apply') ||
    lower.includes('visa') ||
    lower.includes('fee') ||
    lower.includes('budget') ||
    lower.includes('eligib') ||
    lower.includes('personal');

  return { reply, suggestWhatsApp };
}

/* ───────────────────────────────────────────────────────────────────────────
 * AI-Powered British Council IELTS Full 40-Question Mock Test Generator
 * Uses parallel per-part OpenAI / Gemini generation when an API key is set,
 * and seamlessly falls back to the built-in multi-topic engine otherwise.
 * ─────────────────────────────────────────────────────────────────────────── */

interface RawAiPart {
  title?: string;
  passage?: string;
  audio_script?: string;
  question_groups?: Array<{
    from?: number;
    to?: number;
    title?: string;
    instruction?: string;
  }>;
  questions?: Array<{
    question_type?: string;
    prompt?: string;
    options?: string[];
    correct_answer?: string;
    explanation?: string;
  }>;
}

const AI_READING_TOPIC_SEEDS = [
  ['ancient maritime navigation', 'peatland carbon restoration', 'high-speed rail economics'],
  ['vertical hydroponic farming', 'archaeological lidar mapping', 'memory palaces in cognitive science'],
  ['geothermal district heating', 'pollinator corridors in cities', 'economics of open-source science'],
  ['traditional earthquake-resistant timber', 'octopus problem-solving cognition', 'future of museum repatriation'],
  ['salt-tolerant coastal crops', 'evolution of musical notation', 'attention economy and deep reading'],
  ['biodegradable fungal packaging', 'glacier archaeology in mountain passes', 'behavioural nudges in public health'],
];

const AI_LISTENING_TOPIC_SEEDS = [
  [
    'student bicycle-share registration dialogue',
    'historic astronomical observatory visitor tour monologue',
    'two architecture students and tutor discussing green-building studio project',
    'university lecture on migratory bird magnetoreception',
  ],
  [
    'community pottery workshop booking dialogue',
    'national railway heritage museum audio guide monologue',
    'two economics students and supervisor reviewing local farmers market survey',
    'university lecture on early mechanical clocks and timekeeping',
  ],
  [
    'campus volunteering programme sign-up dialogue',
    'coastal wetland bird sanctuary orientation monologue',
    'two psychology students and tutor planning sleep-diary experiment',
    'university lecture on volcanic soil fertility and agriculture',
  ],
];

function sanitizeAiPart(
  raw: RawAiPart,
  expectedCount: number,
  startNum: number,
  sectionIndex: number,
  isListening: boolean
): { section: MockTestSection; questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> } | null {
  if (!raw || typeof raw.title !== 'string' || !Array.isArray(raw.questions)) return null;
  if (raw.questions.length < expectedCount) return null;
  if (isListening && (!raw.audio_script || raw.audio_script.trim().length < 250)) return null;
  if (!isListening && (!raw.passage || raw.passage.trim().length < 400)) return null;

  const trimmedQuestions = raw.questions.slice(0, expectedCount);
  const normalizedQs: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> = [];

  for (let i = 0; i < trimmedQuestions.length; i++) {
    const q = trimmedQuestions[i];
    const qType =
      q.question_type === 'true_false_ng' ||
      q.question_type === 'fill_blank' ||
      q.question_type === 'mcq'
        ? q.question_type
        : 'mcq';

    const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : '';
    const correct = typeof q.correct_answer === 'string' ? q.correct_answer.trim() : '';
    if (!prompt || !correct) return null;

    let options = Array.isArray(q.options)
      ? q.options.map((o) => String(o).trim()).filter(Boolean)
      : [];
    if (qType === 'true_false_ng') {
      options = ['TRUE', 'FALSE', 'NOT GIVEN'];
    } else if (qType === 'mcq' && options.length < 2) {
      return null;
    } else if (qType === 'fill_blank') {
      options = [];
    }

    normalizedQs.push({
      section_index: sectionIndex,
      question_number: startNum + i,
      question_type: qType,
      prompt,
      options,
      correct_answer: correct,
      explanation: typeof q.explanation === 'string' ? q.explanation.trim() : '',
      points: 1,
    });
  }

  const endNum = startNum + expectedCount - 1;
  const groups = Array.isArray(raw.question_groups)
    ? raw.question_groups
        .filter((g) => typeof g?.instruction === 'string' && g.instruction.trim().length > 0)
        .map((g) => ({
          from: Number(g.from) || startNum,
          to: Number(g.to) || endNum,
          title: g.title || `Questions ${Number(g.from) || startNum}–${Number(g.to) || endNum}`,
          instruction: g.instruction!.trim(),
        }))
    : undefined;

  const section: MockTestSection = {
    title: raw.title.trim(),
    subtitle: isListening
      ? `Questions ${startNum}–${endNum} • British Council Listening Part ${sectionIndex + 1}`
      : `Questions ${startNum}–${endNum} • Spend about 20 minutes on Questions ${startNum}–${endNum}`,
    recommended_minutes: isListening ? 8 : 20,
    source_reference:
      'British Council Academic Format • Fresh AI-Authored Unique Test (Cambridge IELTS Standard)',
    ...(groups && groups.length > 0 ? { question_groups: groups } : {}),
    passage: isListening
      ? (raw.passage?.trim() ||
          `Listen carefully to Part ${sectionIndex + 1} using the audio player above and answer Questions ${startNum}–${endNum}.`)
      : raw.passage!.trim(),
    ...(isListening ? { audio_script: raw.audio_script!.trim() } : {}),
  };

  return { section, questions: normalizedQs };
}

export async function generateIeltsMockTestWithAI(params: {
  module: IeltsGeneratorModule;
  seenTopics?: string[];
  theme?: string;
}): Promise<GeneratedTestPayload> {
  if (!isAiConfigured()) {
    return generateBuiltInIeltsTest(params);
  }

  const avoidList = (params.seenTopics ?? []).slice(-18).join(', ');
  const themeNote =
    params.theme && params.theme !== 'random'
      ? `Prefer academic topics related to: ${params.theme}.`
      : 'Choose a fresh, engaging academic subject.';

  try {
    const isListening = params.module === 'Listening';
    const shortId = crypto.randomBytes(4).toString('hex');
    const setNumber = (params.seenTopics?.length ?? 0) + 2;

    if (!isListening) {
      const seedGroup =
        AI_READING_TOPIC_SEEDS[Math.floor(Math.random() * AI_READING_TOPIC_SEEDS.length)];
      const specs = [
        {
          idx: 0,
          start: 1,
          count: 13,
          topic: seedGroup[0],
          structure:
            'Passage 1 (13 questions, Q1–13): Write a 550–650 word factual/historical academic passage with 5–6 paragraphs. Q1–6 MUST be question_type "true_false_ng" (options ["TRUE","FALSE","NOT GIVEN"]). Q7–13 MUST be question_type "fill_blank" (ONE WORD ONLY directly from the passage).',
        },
        {
          idx: 1,
          start: 14,
          count: 13,
          topic: seedGroup[1],
          structure:
            'Passage 2 (13 questions, Q14–26): Write a 600–700 word analytical academic passage with 6 labelled paragraphs formatted as "A\\n<paragraph>\\n\\nB\\n<paragraph>...\\n\\nF\\n<paragraph>". Q14–19 MUST be question_type "mcq" Matching Paragraph Information with options ["A","B","C","D","E","F"]. Q20–23 MUST be question_type "mcq" with 4 full options "A. ...", "B. ...", "C. ...", "D. ...". Q24–26 MUST be question_type "fill_blank" (ONE WORD ONLY from the passage).',
        },
        {
          idx: 2,
          start: 27,
          count: 14,
          topic: seedGroup[2],
          structure:
            'Passage 3 (14 questions, Q27–40): Write a 650–750 word discursive/argumentative academic essay with 6 paragraphs. Q27–31 MUST be question_type "mcq" with 4 full options "A. ...", "B. ...", "C. ...", "D. ...". Q32–36 MUST be question_type "mcq" YES/NO/NOT GIVEN with options ["YES","NO","NOT GIVEN"]. Q37–40 MUST be question_type "fill_blank" (ONE WORD ONLY from the passage).',
        },
      ];

      const parts = await Promise.all(
        specs.map(async (sp) => {
          const rawStr = await callOpenAiChat({
            jsonMode: true,
            temperature: 0.85,
            maxTokens: 3400,
            messages: [
              {
                role: 'system',
                content: `You are a senior IELTS Academic test writer authoring 100% original British Council / Cambridge IELTS Academic standard reading passages. Never copy published books. Return ONLY valid JSON with keys: "title", "passage", "question_groups" (array of {from, to, title, instruction}), and "questions" (array of exactly ${sp.count} objects with keys: question_type, prompt, options, correct_answer, explanation). For mcq questions, correct_answer MUST match one element of options verbatim. For fill_blank questions, correct_answer MUST be a single word that appears verbatim in the passage.`,
              },
              {
                role: 'user',
                content: `Create Reading Passage ${sp.idx + 1} on an original angle of "${sp.topic}" (${themeNote}).
${avoidList ? `Do NOT reuse any of these previously seen topics/titles: ${avoidList}.` : ''}
${sp.structure}
Number question_groups starting from ${sp.start} to ${sp.start + sp.count - 1}.`,
              },
            ],
          });
          const parsed = JSON.parse(rawStr) as RawAiPart;
          return sanitizeAiPart(parsed, sp.count, sp.start, sp.idx, false);
        })
      );

      if (parts.some((p) => !p)) {
        return generateBuiltInIeltsTest(params);
      }

      const validParts = parts as Array<{
        section: MockTestSection;
        questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>>;
      }>;

      return {
        slug: `ai-gen-ielts-reading-${shortId}`,
        exam_type: 'IELTS',
        category: 'Academic Reading',
        title: `IELTS Academic Reading — AI Unique Test #${setNumber}`,
        description:
          'Freshly AI-authored 60-minute, 40-question IELTS Academic Reading mock test in the official British Council 3-passage format (Cambridge IELTS Academic standard).',
        instructions:
          'TIME ALLOWED: 60 minutes. Answer ALL 40 questions across Reading Passages 1, 2 and 3. Spend about 20 minutes per passage and follow strict word limits. Scored on the official 40-question IELTS Academic Reading band scale (practice estimate only).',
        duration_minutes: 60,
        difficulty: 'Cambridge Academic Band 5.0–9.0',
        sections: validParts.map((p) => p.section),
        questions: validParts.flatMap((p) => p.questions),
        topic_ids: validParts.map((p) => p.section.title),
        generated_by: 'cloud_ai',
      };
    }

    // Listening: 4 parallel parts (40 questions, 32 minutes)
    const seedGroup =
      AI_LISTENING_TOPIC_SEEDS[Math.floor(Math.random() * AI_LISTENING_TOPIC_SEEDS.length)];
    const specs = [
      {
        idx: 0,
        start: 1,
        count: 10,
        topic: seedGroup[0],
        structure:
          'Part 1 (10 questions, Q1–10): Everyday social dialogue between two speakers (e.g. STAFF and STUDENT) with 2 realistic self-corrections and a spelled surname. All 10 questions MUST be question_type "fill_blank" (ONE WORD AND/OR A NUMBER).',
      },
      {
        idx: 1,
        start: 11,
        count: 10,
        topic: seedGroup[1],
        structure:
          'Part 2 (10 questions, Q11–20): Public monologue briefing. Q11–15 MUST be question_type "mcq" with 3 options ("A. ...", "B. ...", "C. ..."). Q16–20 MUST be question_type "mcq" Matching Features with options ["A","B","C","D","E","F"] and include the Box of Features A–F inside question_groups[1].instruction.',
      },
      {
        idx: 2,
        start: 21,
        count: 10,
        topic: seedGroup[2],
        structure:
          'Part 3 (10 questions, Q21–30): Academic tutorial discussion between two university students and a tutor. Q21–25 MUST be question_type "mcq" with 3 options ("A. ...", "B. ...", "C. ..."). Q26–30 MUST be question_type "mcq" Matching Decisions with options ["A","B","C","D","E"] and include Options A–E inside question_groups[1].instruction.',
      },
      {
        idx: 3,
        start: 31,
        count: 10,
        topic: seedGroup[3],
        structure:
          'Part 4 (10 questions, Q31–40): Academic university lecture monologue (450–550 words). All 10 questions MUST be question_type "fill_blank" (ONE WORD ONLY directly spoken in the audio_script).',
      },
    ];

    const parts = await Promise.all(
      specs.map(async (sp) => {
        const rawStr = await callOpenAiChat({
          jsonMode: true,
          temperature: 0.85,
          maxTokens: 3000,
          messages: [
            {
              role: 'system',
              content: `You are a senior IELTS Listening exam author creating 100% original British Council / Cambridge IELTS format listening scripts and questions. Return ONLY valid JSON with keys: "title", "passage" (brief 1-2 line context heading), "audio_script" (natural British English spoken transcript), "question_groups" (array of {from, to, title, instruction}), and "questions" (array of exactly ${sp.count} objects with keys: question_type, prompt, options, correct_answer, explanation). Every answer must be unmistakably supported by audio_script.`,
            },
            {
              role: 'user',
              content: `Create Listening Part ${sp.idx + 1} based on "${sp.topic}" (${themeNote}).
${avoidList ? `Do NOT reuse any of these previously seen topics/titles: ${avoidList}.` : ''}
${sp.structure}
Number question_groups starting from ${sp.start} to ${sp.start + sp.count - 1}.`,
            },
          ],
        });
        const parsed = JSON.parse(rawStr) as RawAiPart;
        return sanitizeAiPart(parsed, sp.count, sp.start, sp.idx, true);
      })
    );

    if (parts.some((p) => !p)) {
      return generateBuiltInIeltsTest(params);
    }

    const validParts = parts as Array<{
      section: MockTestSection;
      questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>>;
    }>;

    return {
      slug: `ai-gen-ielts-listening-${shortId}`,
      exam_type: 'IELTS',
      category: 'Listening',
      title: `IELTS Listening — AI Unique Test #${setNumber}`,
      description:
        'Freshly AI-authored 32-minute, 40-question IELTS Listening mock test in the official British Council 4-part format (Cambridge IELTS standard).',
      instructions:
        'TIME ALLOWED: 32 minutes (30 minutes listening + 2 minutes review). Listen to Parts 1–4 using the British English audio player and answer ALL 40 questions. Scored on the official 40-question IELTS Listening band scale (practice estimate only).',
      duration_minutes: 32,
      difficulty: 'Cambridge Academic Band 5.0–9.0',
      sections: validParts.map((p) => p.section),
      questions: validParts.flatMap((p) => p.questions),
      topic_ids: validParts.map((p) => p.section.title),
      generated_by: 'cloud_ai',
    };
  } catch {
    // Graceful fallback if cloud AI is unreachable or returns invalid JSON
    return generateBuiltInIeltsTest(params);
  }
}

export async function generateWritingTaskWithAI(params: {
  format: WritingFormatType;
  seenTopics?: string[];
  theme?: string;
}): Promise<GeneratedWritingTask> {
  if (!isAiConfigured()) {
    return generateBuiltInWritingTask(params);
  }

  const avoid = (params.seenTopics ?? []).slice(-18).join(', ');
  const themeHint =
    params.theme && params.theme !== 'random' ? `Focus area: ${params.theme}.` : '';

  const specByFormat: Record<
    WritingFormatType,
    { exam: 'IELTS' | 'PTE'; targetWords: number; mins: number; guide: string }
  > = {
    ielts_task1: {
      exam: 'IELTS',
      targetWords: 150,
      mins: 20,
      guide:
        'Official British Council IELTS Academic Writing Task 1 (150+ words, 20 mins). Include a realistic plain-text formatted data table OR 6-stage process diagram inside "sourceMaterial" so the candidate has exact figures/stages to report.',
    },
    ielts_task2: {
      exam: 'IELTS',
      targetWords: 250,
      mins: 40,
      guide:
        'Official British Council IELTS Academic Writing Task 2 essay (250+ words, 40 mins). Choose Opinion, Discussion, Advantages/Disadvantages, or Problem-Solution style. Set "sourceMaterial" to empty string.',
    },
    pte_essay: {
      exam: 'PTE',
      targetWords: 200,
      mins: 20,
      guide:
        'Official PTE Academic Write Essay prompt (200–300 words, 20 mins). Clear academic debate prompt. Set "sourceMaterial" to empty string.',
    },
    pte_swt: {
      exam: 'PTE',
      targetWords: 50,
      mins: 10,
      guide:
        'Official PTE Academic Summarize Written Text task (one sentence, 35–75 words). Write an original 130–180 word academic paragraph inside "sourceMaterial" for the candidate to summarise.',
    },
  };

  const spec = specByFormat[params.format];

  try {
    const raw = await callOpenAiChat({
      jsonMode: true,
      temperature: 0.9,
      maxTokens: 1200,
      messages: [
        {
          role: 'system',
          content: `You are an expert IELTS & PTE exam writer generating 100% original writing assessment tasks. Never copy copyrighted books. Return ONLY valid JSON with keys: "taskType", "title", "prompt", "sourceMaterial" (string, empty if not needed).`,
        },
        {
          role: 'user',
          content: `Generate ONE brand-new unique task matching: ${spec.guide} ${themeHint}
${avoid ? `Do NOT repeat any of these previously seen topics/titles: ${avoid}.` : ''}`,
        },
      ],
    });
    const parsed = JSON.parse(raw) as {
      taskType?: string;
      title?: string;
      prompt?: string;
      sourceMaterial?: string;
    };
    if (!parsed.title || !parsed.prompt) {
      return generateBuiltInWritingTask(params);
    }
    return {
      id: `w-ai-${crypto.randomBytes(3).toString('hex')}`,
      exam: spec.exam,
      format: params.format,
      taskType: parsed.taskType?.trim() || `${spec.exam} Writing Practice`,
      title: parsed.title.trim(),
      prompt: parsed.prompt.trim(),
      sourceMaterial: parsed.sourceMaterial?.trim() || undefined,
      targetWords: spec.targetWords,
      recommendedMinutes: spec.mins,
      topicId: parsed.title.trim(),
      generatedBy: 'cloud_ai',
    };
  } catch {
    return generateBuiltInWritingTask(params);
  }
}

export async function generateSpeakingTaskWithAI(params: {
  format: SpeakingFormatType;
  seenTopics?: string[];
  theme?: string;
}): Promise<GeneratedSpeakingTask> {
  if (!isAiConfigured()) {
    return generateBuiltInSpeakingTask(params);
  }

  const avoid = (params.seenTopics ?? []).slice(-18).join(', ');
  const themeHint =
    params.theme && params.theme !== 'random' ? `Focus area: ${params.theme}.` : '';

  const specByFormat: Record<
    SpeakingFormatType,
    { exam: 'IELTS' | 'PTE'; partLabel: string; targetSeconds: number; guide: string }
  > = {
    ielts_part1: {
      exam: 'IELTS',
      partLabel: 'IELTS Speaking Part 1 • Introduction & Interview (4–5 mins)',
      targetSeconds: 75,
      guide:
        'British Council IELTS Speaking Part 1: 4 natural everyday examiner questions on a fresh familiar topic in "bulletPoints" (array of 4 numbered questions). Leave "readAloudParagraph" empty.',
    },
    ielts_part2: {
      exam: 'IELTS',
      partLabel: 'IELTS Speaking Part 2 • Individual Long Turn (1 min prep • 1–2 min talk)',
      targetSeconds: 110,
      guide:
        'British Council IELTS Speaking Part 2 Cue Card: "Describe a..." title, concise prompt instruction, exactly 4 bullet points in "bulletPoints", and 1 examiner rounding question in "followUpQuestion". Leave "readAloudParagraph" empty.',
    },
    ielts_part3: {
      exam: 'IELTS',
      partLabel: 'IELTS Speaking Part 3 • Two-Way Abstract Discussion (4–5 mins)',
      targetSeconds: 100,
      guide:
        'British Council IELTS Speaking Part 3: 3 linked analytical/abstract examiner discussion questions in "bulletPoints" (numbered 1–3). Leave "readAloudParagraph" empty.',
    },
    pte_speaking: {
      exam: 'PTE',
      partLabel: 'PTE Academic Speaking • Read Aloud & Oral Fluency (40–60 secs)',
      targetSeconds: 45,
      guide:
        'PTE Academic Read Aloud + summary sentence: write an original 65–85 word formal academic paragraph in "readAloudParagraph" for the student to read aloud clearly. Leave "bulletPoints" as empty array.',
    },
  };

  const spec = specByFormat[params.format];

  try {
    const raw = await callOpenAiChat({
      jsonMode: true,
      temperature: 0.9,
      maxTokens: 1000,
      messages: [
        {
          role: 'system',
          content: `You are an IELTS & PTE Speaking examiner authoring 100% original speaking practice prompts. Return ONLY valid JSON with keys: "title", "prompt", "bulletPoints" (string array), "followUpQuestion" (string), "readAloudParagraph" (string).`,
        },
        {
          role: 'user',
          content: `Generate ONE brand-new unique speaking task: ${spec.guide} ${themeHint}
${avoid ? `Do NOT repeat any of these previously seen topics/titles: ${avoid}.` : ''}`,
        },
      ],
    });
    const parsed = JSON.parse(raw) as {
      title?: string;
      prompt?: string;
      bulletPoints?: string[];
      followUpQuestion?: string;
      readAloudParagraph?: string;
    };
    if (!parsed.title || !parsed.prompt) {
      return generateBuiltInSpeakingTask(params);
    }
    return {
      id: `sp-ai-${crypto.randomBytes(3).toString('hex')}`,
      exam: spec.exam,
      format: params.format,
      partLabel: spec.partLabel,
      title: parsed.title.trim(),
      prompt: parsed.prompt.trim(),
      bulletPoints:
        Array.isArray(parsed.bulletPoints) && parsed.bulletPoints.length > 0
          ? parsed.bulletPoints.map((b) => String(b).trim()).filter(Boolean)
          : undefined,
      followUpQuestion: parsed.followUpQuestion?.trim() || undefined,
      readAloudParagraph: parsed.readAloudParagraph?.trim() || undefined,
      targetSeconds: spec.targetSeconds,
      topicId: parsed.title.trim(),
      generatedBy: 'cloud_ai',
    };
  } catch {
    return generateBuiltInSpeakingTask(params);
  }
}

export async function generatePteMockTestWithAI(params: {
  module: PteGeneratorModule;
  seenTopics?: string[];
}): Promise<GeneratedPtePayload> {
  if (!isAiConfigured()) {
    return generateBuiltInPteTest(params);
  }

  const avoid = (params.seenTopics ?? []).slice(-18).join(', ');
  const shortId = crypto.randomBytes(4).toString('hex');
  const setNumber = (params.seenTopics?.length ?? 0) + 2;

  try {
    const isListening = params.module === 'Listening';
    const raw = await callOpenAiChat({
      jsonMode: true,
      temperature: 0.85,
      maxTokens: 3200,
      messages: [
        {
          role: 'system',
          content: `You are an expert PTE Academic test writer creating 100% original practice tests. Return ONLY valid JSON with key "parts" (array of 2 objects, each with "title", "passage", "audio_script" if Listening, and "questions" array of objects with question_type "mcq"|"fill_blank", prompt, options, correct_answer, explanation).`,
        },
        {
          role: 'user',
          content: isListening
            ? `Create a fresh 2-part PTE Academic Listening test (3 questions per part = 6 total: Q1 and Q4 must be Highlight Correct Summary mcq with 4 options; Q2, Q3, Q5, Q6 are comprehension mcq). Each part needs a 110–150 word academic lecture in "audio_script". ${avoid ? `Avoid these topics: ${avoid}.` : ''}`
            : `Create a fresh 2-part PTE Academic Reading & Grammar test (5 questions per part = 10 total). Part 1: 150-word academic passage + 5 comprehension/vocabulary mcq. Part 2: 4 academic collocation/grammar mcq + 1 fill_blank single academic word. ${avoid ? `Avoid these topics: ${avoid}.` : ''}`,
        },
      ],
    });
    const parsed = JSON.parse(raw) as { parts?: RawAiPart[] };
    if (!Array.isArray(parsed.parts) || parsed.parts.length < 2) {
      return generateBuiltInPteTest(params);
    }

    const expectedPerPart = isListening ? [3, 3] : [5, 5];
    const startNums = isListening ? [1, 4] : [1, 6];
    const p0 = sanitizeAiPart(parsed.parts[0], expectedPerPart[0], startNums[0], 0, isListening);
    const p1 = sanitizeAiPart(parsed.parts[1], expectedPerPart[1], startNums[1], 1, isListening);
    if (!p0 || !p1) return generateBuiltInPteTest(params);

    const sections = [p0.section, p1.section].map((s) => ({
      ...s,
      source_reference: 'PTE Academic Practice Format • Fresh AI-Authored Unique Test',
    }));

    return {
      slug: `ai-gen-pte-${isListening ? 'listening' : 'reading'}-${shortId}`,
      exam_type: 'PTE',
      category: params.module,
      title: `PTE Academic ${params.module} — AI Unique Test #${setNumber}`,
      description: `Freshly AI-authored PTE Academic ${params.module} test scored on the 10–90 practice scale.`,
      instructions: isListening
        ? 'Play the lecture audio in each part and answer all 6 questions within 12 minutes. Scores are PENTA practice estimates (10–90 scale).'
        : 'Complete all 10 PTE Academic reading, collocation and grammar questions within 18 minutes. Scores are PENTA practice estimates (10–90 scale).',
      duration_minutes: isListening ? 12 : 18,
      difficulty: 'Intermediate–Advanced',
      sections,
      questions: [...p0.questions, ...p1.questions],
      topic_ids: sections.map((s) => s.title),
      generated_by: 'cloud_ai',
    };
  } catch {
    return generateBuiltInPteTest(params);
  }
}

export { evaluateWritingLocally };
