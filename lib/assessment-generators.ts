import crypto from 'node:crypto';
import type { MockTestQuestion, MockTestSection } from './types';
import type { WritingFeedback } from './ai';

/* ═══════════════════════════════════════════════════════════════════════════
 * 1. WRITING PRACTICE UNIQUE GENERATOR (IELTS Task 1, Task 2, PTE Essay, PTE SWT)
 * ═══════════════════════════════════════════════════════════════════════════ */

export type WritingFormatType =
  | 'ielts_task1'
  | 'ielts_task2'
  | 'pte_essay'
  | 'pte_swt';

export interface GeneratedWritingTask {
  id: string;
  exam: 'IELTS' | 'PTE';
  format: WritingFormatType;
  taskType: string;
  title: string;
  prompt: string;
  sourceMaterial?: string; // Data table / chart summary / academic paragraph for SWT or Task 1
  targetWords: number;
  recommendedMinutes: number;
  topicId: string;
  generatedBy: 'cloud_ai' | 'built_in_engine';
}

const WRITING_BANK: Array<Omit<GeneratedWritingTask, 'id' | 'generatedBy'>> = [
  // IELTS Academic Task 1 (150+ words, 20 mins — British Council Format with real data)
  {
    exam: 'IELTS',
    format: 'ielts_task1',
    taskType: 'IELTS Academic Writing Task 1 — Data Table Report (150+ words • 20 mins)',
    title: 'International Student Enrolment by Destination (2018–2024)',
    prompt:
      'The table below shows the number of postgraduate students from a South Asian country enrolling in four international study destinations between 2018 and 2024 (in thousands). Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    sourceMaterial: `POSTGRADUATE ENROLMENTS (THOUSANDS OF STUDENTS)
Destination      | 2018 | 2020 | 2022 | 2024
United Kingdom   | 12.4 | 16.8 | 29.5 | 34.2
Australia        | 15.1 | 11.2 | 17.6 | 24.8
Canada           |  9.8 | 10.5 | 21.3 | 19.4
Germany          |  4.2 |  5.6 |  9.1 | 14.7`,
    targetWords: 150,
    recommendedMinutes: 20,
    topicId: 'w-t1-student-enrolment',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task1',
    taskType: 'IELTS Academic Writing Task 1 — Energy Trend Comparison (150+ words • 20 mins)',
    title: 'Electricity Generation Sources in Two Coastal Cities (2005 vs 2025)',
    prompt:
      'The data below compare the percentage of municipal electricity generated from five energy sources in two coastal cities, Port Haven and Bayside, in 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    sourceMaterial: `SHARE OF ELECTRICITY GENERATION (%)
Source        | Port Haven 2005 | Port Haven 2025 | Bayside 2005 | Bayside 2025
Coal          |       52%       |       14%       |      40%     |      18%
Natural Gas   |       31%       |       28%       |      35%     |      26%
Offshore Wind |        6%       |       34%       |       4%     |      22%
Solar PV      |        2%       |       16%       |       6%     |      24%
Hydroelectric |        9%       |        8%       |      15%     |      10%`,
    targetWords: 150,
    recommendedMinutes: 20,
    topicId: 'w-t1-energy-cities',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task1',
    taskType: 'IELTS Academic Writing Task 1 — Process Description (150+ words • 20 mins)',
    title: 'Closed-Loop Urban Greywater Recycling System',
    prompt:
      'The process overview below outlines six stages through which domestic greywater from apartment sinks and showers is purified for landscape irrigation and toilet flushing. Summarise the information by selecting and reporting the main stages clearly. Write at least 150 words.',
    sourceMaterial: `PROCESS STAGES — URBAN GREYWATER RECYCLING
Stage 1: Collection — Wastewater from showers, baths and hand basins enters dual-pipe drains (separate from toilet sewage).
Stage 2: Coarse Screening — Mesh strainers trap hair, lint and solid debris.
Stage 3: Biological Bio-Filter — Water trickles through gravel and sand beds colonised by beneficial microbes that digest soaps and organic matter.
Stage 4: Ultrafiltration Membrane — Microscopic hollow fibres remove suspended particles down to 0.02 microns.
Stage 5: UV Disinfection — Ultraviolet lamps neutralise remaining bacteria without adding chlorine odour.
Stage 6: Storage & Reuse — Treated water is held in a violet-coded cistern and pumped for garden irrigation and building cooling towers.`,
    targetWords: 150,
    recommendedMinutes: 20,
    topicId: 'w-t1-greywater-process',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task1',
    taskType: 'IELTS Academic Writing Task 1 — Commuter Mode Share (150+ words • 20 mins)',
    title: 'Daily Commuting Patterns Before and After Metro Expansion',
    prompt:
      'The figures below show how commuters in a metropolitan area travelled to work in 2015 and 2025, following the opening of three underground metro lines and protected cycle lanes. Summarise the main features and make relevant comparisons. Write at least 150 words.',
    sourceMaterial: `COMMUTER TRANSPORT SHARE (%) & AVERAGE ONE-WAY TIME
Mode             | 2015 Share | 2025 Share | 2015 Avg Time | 2025 Avg Time
Private Car      |    58%     |    36%     |   49 mins     |   44 mins
Bus              |    21%     |    14%     |   42 mins     |   38 mins
Underground Metro|    11%     |    31%     |   31 mins     |   26 mins
Cycling          |     4%     |    12%     |   28 mins     |   23 mins
Walking          |     6%     |     7%     |   22 mins     |   22 mins`,
    targetWords: 150,
    recommendedMinutes: 20,
    topicId: 'w-t1-commuter-metro',
  },

  // IELTS Academic Task 2 (250+ words, 40 mins — British Council Format)
  {
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Discussion Essay (250+ words • 40 mins)',
    title: 'Public Funding: Basic Scientific Research vs Immediate Social Needs',
    prompt:
      'Some people argue that governments should prioritise funding applied research that solves immediate healthcare and infrastructure challenges, while others believe long-term investment in pure theoretical science is equally vital. Discuss both views and give your own opinion. Write at least 250 words.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-science-funding',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Opinion Essay (250+ words • 40 mins)',
    title: 'Remote Work and the Future of Major City Centres',
    prompt:
      'With flexible and remote working becoming permanent in many industries, some urban planners believe traditional downtown office districts will no longer be necessary. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples from your knowledge or experience. Write at least 250 words.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-remote-cities',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Problem & Solution Essay (250+ words • 40 mins)',
    title: 'Declining Long-Form Reading Among University Students',
    prompt:
      'Many university lecturers observe that incoming students increasingly struggle to concentrate on long academic books and research articles due to short-form digital media habits. What are the main causes of this trend, and what practical measures can universities and students take to address it? Write at least 250 words.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-deep-reading',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Advantages & Disadvantages (250+ words • 40 mins)',
    title: 'Mandatory Gap Year Before University Admission',
    prompt:
      'In several countries, education advisers encourage secondary school graduates to take a structured gap year for work experience or community service before entering university. Do the advantages of delaying university entry outweigh the disadvantages? Write at least 250 words.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-gap-year',
  },
  {
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Two-Part Question (250+ words • 40 mins)',
    title: 'Preserving Historic Architecture in Rapidly Growing Cities',
    prompt:
      'In many rapidly urbanising cities, historic neighbourhoods are being demolished to make room for high-density apartments and commercial towers. Why is this happening, and is it a positive or negative development? Write at least 250 words.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-historic-cities',
  },

  // PTE Academic Write Essay (200–300 words, 20 mins)
  {
    exam: 'PTE',
    format: 'pte_essay',
    taskType: 'PTE Academic Write Essay (200–300 words • 20 mins)',
    title: 'Should University Tuition Focus on Employability or Broad Education?',
    prompt:
      'Some employers contend that universities should concentrate primarily on job-ready technical training rather than broad humanities and theoretical subjects. Do you agree or disagree? Support your viewpoint with clear arguments and examples in 200–300 words.',
    targetWords: 200,
    recommendedMinutes: 20,
    topicId: 'w-pte-employability',
  },
  {
    exam: 'PTE',
    format: 'pte_essay',
    taskType: 'PTE Academic Write Essay (200–300 words • 20 mins)',
    title: 'Congestion Pricing in Megacities',
    prompt:
      'Charging private motorists a daily fee to drive into crowded city centres is the most effective way to cut air pollution and fund public transport. Discuss whether you agree or disagree in 200–300 words.',
    targetWords: 200,
    recommendedMinutes: 20,
    topicId: 'w-pte-congestion-pricing',
  },
  {
    exam: 'PTE',
    format: 'pte_essay',
    taskType: 'PTE Academic Write Essay (200–300 words • 20 mins)',
    title: 'Open-Access Academic Publishing',
    prompt:
      'Should all publicly funded university research papers be made freely accessible online rather than placed behind paid journal subscriptions? Present your argument clearly in 200–300 words.',
    targetWords: 200,
    recommendedMinutes: 20,
    topicId: 'w-pte-open-access',
  },

  // PTE Summarize Written Text (35–75 words, ONE sentence, with full source paragraph)
  {
    exam: 'PTE',
    format: 'pte_swt',
    taskType: 'PTE Summarize Written Text (One sentence, 35–75 words • 10 mins)',
    title: 'Seagrass Meadows as Blue Carbon Sinks',
    prompt:
      'Read the academic passage below and summarise it in ONE single, grammatically complete sentence of 35–75 words capturing the key points.',
    sourceMaterial:
      'Although coastal seagrass meadows cover less than 0.2 percent of the global ocean floor, marine ecologists estimate that they capture and store carbon in underwater sediments up to thirty-five times faster per hectare than tropical rainforests. Beyond mitigating climate change, dense seagrass beds stabilise coastal seabeds against storm erosion, filter excess agricultural nutrients from river runoff, and serve as vital nursery habitats for commercially valuable fish and shellfish. However, coastal dredging, boat anchoring and untreated sewage discharge have destroyed nearly a third of worldwide seagrass area over the past century, prompting international conservation teams to launch large-scale underwater seed-broadcasting restoration projects.',
    targetWords: 50,
    recommendedMinutes: 10,
    topicId: 'w-swt-seagrass',
  },
  {
    exam: 'PTE',
    format: 'pte_swt',
    taskType: 'PTE Summarize Written Text (One sentence, 35–75 words • 10 mins)',
    title: 'Cross-Laminated Timber in Sustainable High-Rise Construction',
    prompt:
      'Read the academic passage below and summarise it in ONE single, grammatically complete sentence of 35–75 words capturing the key points.',
    sourceMaterial:
      'Concrete and steel account for roughly fifteen percent of global industrial carbon emissions, pushing structural engineers to explore engineered mass timber as a lower-carbon alternative for mid-rise and high-rise buildings. Cross-laminated timber (CLT) is manufactured by bonding perpendicular layers of kiln-dried softwood planks under high pressure, yielding lightweight panels with exceptional load-bearing strength and predictable fire resistance because their outer layer chars slowly to insulate the structural core. Because prefabricated timber slabs arrive pre-cut from factories, construction times can shrink by up to twenty-five percent while sequestering carbon absorbed during tree growth—provided timber is sourced strictly from certified, sustainably replanted forests.',
    targetWords: 50,
    recommendedMinutes: 10,
    topicId: 'w-swt-mass-timber',
  },
  {
    exam: 'PTE',
    format: 'pte_swt',
    taskType: 'PTE Summarize Written Text (One sentence, 35–75 words • 10 mins)',
    title: 'Bilingualism and Cognitive Flexibility Across the Lifespan',
    prompt:
      'Read the academic passage below and summarise it in ONE single, grammatically complete sentence of 35–75 words capturing the key points.',
    sourceMaterial:
      'Early twentieth-century educators once worried that raising children with two languages might confuse vocabulary acquisition, yet contemporary neuroimaging studies demonstrate that regular bilingualism strengthens executive control networks in the prefrontal cortex. Because bilingual speakers continuously monitor social context and inhibit whichever language is not currently needed, they frequently display sharper task-switching efficiency and greater metalinguistic awareness throughout adulthood. Longitudinal clinical observations further suggest that lifelong active use of two or more languages does not prevent neurological ageing itself, but builds cognitive reserve that can delay the outward symptoms of age-related memory decline by several years.',
    targetWords: 50,
    recommendedMinutes: 10,
    topicId: 'w-swt-bilingual-brain',
  },
];

export function generateBuiltInWritingTask(params: {
  format: WritingFormatType;
  seenTopics?: string[];
}): GeneratedWritingTask {
  const seen = new Set(params.seenTopics ?? []);
  const matching = WRITING_BANK.filter((item) => item.format === params.format);
  const unseen = matching.filter((item) => !seen.has(item.topicId));
  const pool = unseen.length > 0 ? unseen : matching;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  return {
    ...chosen,
    id: `w-gen-${crypto.randomBytes(3).toString('hex')}`,
    generatedBy: 'built_in_engine',
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
 * 2. SPEAKING PRACTICE UNIQUE GENERATOR (IELTS Parts 1, 2, 3 & PTE Read Aloud)
 * ═══════════════════════════════════════════════════════════════════════════ */

export type SpeakingFormatType =
  | 'ielts_part1'
  | 'ielts_part2'
  | 'ielts_part3'
  | 'pte_speaking';

export interface GeneratedSpeakingTask {
  id: string;
  exam: 'IELTS' | 'PTE';
  format: SpeakingFormatType;
  partLabel: string;
  title: string;
  prompt: string;
  bulletPoints?: string[];
  followUpQuestion?: string;
  readAloudParagraph?: string;
  targetSeconds: number;
  topicId: string;
  generatedBy: 'cloud_ai' | 'built_in_engine';
}

const SPEAKING_BANK: Array<Omit<GeneratedSpeakingTask, 'id' | 'generatedBy'>> = [
  // IELTS Speaking Part 1 — Examiner Interview (4 linked questions)
  {
    exam: 'IELTS',
    format: 'ielts_part1',
    partLabel: 'IELTS Speaking Part 1 • Introduction & Interview (4–5 mins)',
    title: 'Everyday Routine, Reading & Quiet Spaces',
    prompt:
      'Answer all four British Council Part 1 examiner questions naturally in 2–4 sentences each. Aim to speak clearly for 60–90 seconds in total.',
    bulletPoints: [
      '1. Do you prefer studying or working in the morning or late at night? Why?',
      '2. Where do you usually go when you want a quiet place to concentrate?',
      '3. Has the way you read books or news changed over the past few years?',
      '4. Do you think libraries will still be important for students in the future?',
    ],
    targetSeconds: 75,
    topicId: 'sp-p1-study-routine',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part1',
    partLabel: 'IELTS Speaking Part 1 • Introduction & Interview (4–5 mins)',
    title: 'Hometown, Public Transport & Local Markets',
    prompt:
      'Answer all four British Council Part 1 examiner questions naturally with clear reasons and brief personal examples.',
    bulletPoints: [
      '1. What do you like most about the city or town where you currently live?',
      '2. How do most students and commuters travel around your area?',
      '3. Do you enjoy visiting traditional markets or modern shopping malls more?',
      '4. What is one improvement you would like to see in your neighbourhood?',
    ],
    targetSeconds: 75,
    topicId: 'sp-p1-hometown-transport',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part1',
    partLabel: 'IELTS Speaking Part 1 • Introduction & Interview (4–5 mins)',
    title: 'Weather, Outdoor Parks & Seasonal Food',
    prompt:
      'Answer all four British Council Part 1 examiner questions fluently with natural phrasing and varied vocabulary.',
    bulletPoints: [
      '1. Which season of the year do you enjoy the most in your country, and why?',
      '2. How does hot or rainy weather usually affect your weekend plans?',
      '3. Do you often spend time in public parks or gardens with friends or family?',
      '4. Are there particular traditional foods people prefer to eat during winter?',
    ],
    targetSeconds: 75,
    topicId: 'sp-p1-weather-parks',
  },

  // IELTS Speaking Part 2 — Official Cue Card (1 min prep + 1–2 min talk)
  {
    exam: 'IELTS',
    format: 'ielts_part2',
    partLabel: 'IELTS Speaking Part 2 • Individual Long Turn (1 min prep • 1–2 min talk)',
    title: 'Describe a Skill You Learned Outside Formal Classes',
    prompt:
      'Talk about a useful practical or creative skill you learned outside school or university classes. Speak continuously for 1.5 to 2 minutes covering every bullet point.',
    bulletPoints: [
      'What the skill is and when you started learning it',
      'How you learned it (e.g., from a relative, online, or through practice)',
      'What difficulties you faced at the beginning',
      'And explain how this skill has helped you in your daily life or studies.',
    ],
    followUpQuestion: 'Rounding question: Would you like to teach this skill to someone else one day?',
    targetSeconds: 110,
    topicId: 'sp-p2-informal-skill',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part2',
    partLabel: 'IELTS Speaking Part 2 • Individual Long Turn (1 min prep • 1–2 min talk)',
    title: 'Describe a Historic Building or Place You Visited',
    prompt:
      'Talk about a historic building, monument, or heritage site you have visited or read about in detail. Speak for 1.5 to 2 minutes covering all points below.',
    bulletPoints: [
      'Where this place is located and what it looks like',
      'When and why you visited it (or learned about it)',
      'What people can see or do there',
      'And explain why you think this place is culturally or historically significant.',
    ],
    followUpQuestion: 'Rounding question: Do young people in your country enjoy visiting historic landmarks?',
    targetSeconds: 110,
    topicId: 'sp-p2-historic-place',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part2',
    partLabel: 'IELTS Speaking Part 2 • Individual Long Turn (1 min prep • 1–2 min talk)',
    title: 'Describe a Goal You Worked Hard to Achieve',
    prompt:
      'Talk about an academic, personal, or career goal that required sustained effort to accomplish. Speak for 1.5 to 2 minutes.',
    bulletPoints: [
      'What the goal was and why it mattered to you',
      'How you planned and organised your time',
      'Who supported or encouraged you along the way',
      'And explain how you felt once you achieved it.',
    ],
    followUpQuestion: 'Rounding question: What is the next major goal you are currently working toward?',
    targetSeconds: 110,
    topicId: 'sp-p2-achieved-goal',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part2',
    partLabel: 'IELTS Speaking Part 2 • Individual Long Turn (1 min prep • 1–2 min talk)',
    title: 'Describe a Piece of Technology That Simplifies Your Studies',
    prompt:
      'Talk about a digital device, app, or online tool that has genuinely improved how you study or organise your work. Speak for 1.5 to 2 minutes.',
    bulletPoints: [
      'What the technology is and how you first discovered it',
      'How frequently you use it and for what tasks',
      'How your routine was different before you started using it',
      'And explain whether you think it has any drawbacks.',
    ],
    followUpQuestion: 'Rounding question: Could you manage a full week of study without using it?',
    targetSeconds: 110,
    topicId: 'sp-p2-study-tech',
  },

  // IELTS Speaking Part 3 — Abstract Two-Way Discussion
  {
    exam: 'IELTS',
    format: 'ielts_part3',
    partLabel: 'IELTS Speaking Part 3 • Two-Way Abstract Discussion (4–5 mins)',
    title: 'Lifelong Learning, Automation & Future Careers',
    prompt:
      'Respond thoughtfully to these three linked British Council Part 3 examiner questions. Develop balanced arguments with clear examples and academic linking phrases.',
    bulletPoints: [
      '1. Why do many professionals today need to retrain several times during their careers compared with previous generations?',
      '2. Who should bear the primary responsibility for worker retraining — governments, employers, or individuals?',
      '3. How might universities need to redesign undergraduate degrees over the next twenty years?',
    ],
    targetSeconds: 100,
    topicId: 'sp-p3-lifelong-learning',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part3',
    partLabel: 'IELTS Speaking Part 3 • Two-Way Abstract Discussion (4–5 mins)',
    title: 'Urban Green Spaces, Housing & Community Well-being',
    prompt:
      'Discuss all three analytical Part 3 questions below in depth, comparing different viewpoints and long-term societal impacts.',
    bulletPoints: [
      '1. Why do residents in high-density cities place increasing value on public parks and walkable streets?',
      '2. Should city councils prioritise affordable housing or environmental preservation when land is scarce?',
      '3. How can architecture influence whether neighbours feel connected or isolated from one another?',
    ],
    targetSeconds: 100,
    topicId: 'sp-p3-urban-wellbeing',
  },
  {
    exam: 'IELTS',
    format: 'ielts_part3',
    partLabel: 'IELTS Speaking Part 3 • Two-Way Abstract Discussion (4–5 mins)',
    title: 'Global Media, Cultural Heritage & Language Diversity',
    prompt:
      'Answer these three Part 3 discussion questions with structured reasoning and real-world illustrations.',
    bulletPoints: [
      '1. Does the global spread of English threaten regional languages and local literature?',
      '2. How can digital platforms help preserve endangered cultural traditions rather than erase them?',
      '3. Should museums return historical artefacts to their countries of origin, or share them internationally?',
    ],
    targetSeconds: 100,
    topicId: 'sp-p3-cultural-heritage',
  },

  // PTE Academic Speaking — Read Aloud + Analytical Response
  {
    exam: 'PTE',
    format: 'pte_speaking',
    partLabel: 'PTE Academic Speaking • Read Aloud & Oral Fluency (40–60 secs)',
    title: 'Read Aloud: Geothermal Energy and Urban District Heating',
    prompt:
      'Read the academic paragraph below aloud at a steady, natural pace with clear stress and intonation, then add one sentence in your own words summarising its main takeaway.',
    readAloudParagraph:
      'Beneath the surface of tectonically active regions, naturally heated underground water reservoirs offer a remarkably steady source of low-carbon energy. Unlike solar arrays or wind turbines, whose output fluctuates with cloud cover and seasonal gusts, geothermal district heating networks circulate warmth continuously through insulated pipes to thousands of homes and university buildings, cutting winter fossil-fuel demand substantially.',
    targetSeconds: 45,
    topicId: 'sp-pte-geothermal',
  },
  {
    exam: 'PTE',
    format: 'pte_speaking',
    partLabel: 'PTE Academic Speaking • Read Aloud & Oral Fluency (40–60 secs)',
    title: 'Read Aloud: Citizen Science and Biodiversity Monitoring',
    prompt:
      'Read the academic paragraph below aloud clearly and fluently, paying attention to multisyllabic words and natural phrasing, then briefly state why citizen science matters.',
    readAloudParagraph:
      'Over the past decade, smartphone applications equipped with acoustic sensors and image-recognition software have transformed ordinary hikers and students into valuable contributors to ecological research. By uploading timestamped sightings of migratory birds, urban pollinators and coastal plants, citizen scientists generate continental-scale datasets that small university research teams could never assemble independently.',
    targetSeconds: 45,
    topicId: 'sp-pte-citizen-science',
  },
  {
    exam: 'PTE',
    format: 'pte_speaking',
    partLabel: 'PTE Academic Speaking • Read Aloud & Oral Fluency (40–60 secs)',
    title: 'Read Aloud: Micro-Credentials in International Higher Education',
    prompt:
      'Read the academic paragraph below aloud steadily with crisp articulation and clear pauses at punctuation, then add a brief comment on whether short courses help graduates.',
    readAloudParagraph:
      'As industries adopt data analytics and sustainable engineering at an accelerating pace, universities worldwide are supplementing traditional multi-year degrees with stackable micro-credentials. These focused, credit-bearing modules allow working graduates and international learners to verify emerging technical competencies quickly while gradually accumulating credits toward a full postgraduate qualification.',
    targetSeconds: 45,
    topicId: 'sp-pte-microcredentials',
  },
];

export function generateBuiltInSpeakingTask(params: {
  format: SpeakingFormatType;
  seenTopics?: string[];
}): GeneratedSpeakingTask {
  const seen = new Set(params.seenTopics ?? []);
  const matching = SPEAKING_BANK.filter((item) => item.format === params.format);
  const unseen = matching.filter((item) => !seen.has(item.topicId));
  const pool = unseen.length > 0 ? unseen : matching;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  return {
    ...chosen,
    id: `sp-gen-${crypto.randomBytes(3).toString('hex')}`,
    generatedBy: 'built_in_engine',
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
 * 3. BUILT-IN WRITING PRACTICE ANALYZER FALLBACK (When no Cloud AI key is set)
 * ═══════════════════════════════════════════════════════════════════════════ */

export function evaluateWritingLocally(params: {
  examType: 'IELTS' | 'PTE';
  taskType: string;
  promptText: string;
  responseText: string;
}): WritingFeedback {
  const cleaned = params.responseText.trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = cleaned.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const paragraphs = cleaned.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const lowerWords = words.map((w) => w.toLowerCase().replace(/[^a-z'-]/g, '')).filter(Boolean);
  const uniqueWords = new Set(lowerWords);
  const lexicalRatio = lowerWords.length > 0 ? uniqueWords.size / lowerWords.length : 0;
  const avgSentenceLen = sentences.length > 0 ? wordCount / sentences.length : wordCount;

  const isSwt = params.taskType.toLowerCase().includes('summarize written text');
  const isTask1 = params.taskType.toLowerCase().includes('task 1');
  const targetMin = isSwt ? 35 : isTask1 ? 150 : params.examType === 'PTE' ? 200 : 250;

  const connectors = [
    'however', 'moreover', 'furthermore', 'consequently', 'therefore', 'nevertheless',
    'although', 'whereas', 'while', 'in contrast', 'for instance', 'in addition',
    'overall', 'consequently', 'significantly', 'notably', 'despite',
  ];
  const lowerFull = cleaned.toLowerCase();
  const connectorCount = connectors.filter((c) => lowerFull.includes(c)).length;

  let band = 5.5;
  if (isSwt) {
    if (wordCount >= 35 && wordCount <= 75 && sentences.length === 1) band += 1.0;
    else if (sentences.length > 1) band -= 0.5;
  } else {
    if (wordCount >= targetMin) band += 0.8;
    else if (wordCount >= targetMin * 0.7) band += 0.3;
    else band -= 0.7;
    if (paragraphs.length >= 3) band += 0.4;
  }
  if (lexicalRatio >= 0.55) band += 0.5;
  else if (lexicalRatio >= 0.46) band += 0.2;
  if (connectorCount >= 3) band += 0.5;
  else if (connectorCount >= 1) band += 0.2;
  if (avgSentenceLen >= 13 && avgSentenceLen <= 26) band += 0.3;

  band = Math.max(4.0, Math.min(8.5, Math.round(band * 2) / 2));

  const estimated_score =
    params.examType === 'IELTS'
      ? `Estimated Band ${band.toFixed(1)}`
      : `Estimated ${Math.max(30, Math.min(85, Math.round(band * 9.5)))} / 90`;

  const strengths: string[] = [];
  if (wordCount >= targetMin && (!isSwt || wordCount <= 75)) {
    strengths.push(`Your response length (${wordCount} words) meets the recommended task target.`);
  }
  if (connectorCount >= 2) {
    strengths.push(`Good use of ${connectorCount} academic linking devices to organise ideas.`);
  }
  if (lexicalRatio >= 0.5) {
    strengths.push(`Strong lexical variety (${Math.round(lexicalRatio * 100)}% unique words).`);
  }
  if (!isSwt && paragraphs.length >= 3) {
    strengths.push(`Clear multi-paragraph structure (${paragraphs.length} paragraphs).`);
  }
  if (strengths.length === 0) {
    strengths.push('Clear initial draft — expand supporting examples and paragraph organisation to raise your band.');
  }

  const grammar_suggestions: Array<{ issue: string; suggestion: string }> = [];
  if (isSwt && sentences.length > 1) {
    grammar_suggestions.push({
      issue: `${sentences.length} separate sentences used`,
      suggestion: 'PTE Summarize Written Text must be written as ONE single grammatically complete sentence ending with one full stop.',
    });
  }
  if (/\bi\s/.test(cleaned)) {
    grammar_suggestions.push({
      issue: 'Lowercase pronoun "i"',
      suggestion: 'Always capitalise the personal pronoun "I".',
    });
  }
  if (avgSentenceLen < 10) {
    grammar_suggestions.push({
      issue: `Short average sentence length (${Math.round(avgSentenceLen)} words)`,
      suggestion: 'Combine related clauses using subordinate conjunctions ("although", "whereas", "which") to show Grammatical Range.',
    });
  }
  if (grammar_suggestions.length === 0) {
    grammar_suggestions.push({
      issue: 'Sentence variety check',
      suggestion: 'Aim to include at least one complex conditional or passive/participle clause alongside clear simple sentences.',
    });
  }

  const vocabulary_suggestions: Array<{ original: string; upgraded: string; reason: string }> = [];
  const swaps: Array<[RegExp, string, string, string]> = [
    [/\bgood\b/i, 'good', 'beneficial / advantageous', 'More precise academic register'],
    [/\bbad\b/i, 'bad', 'detrimental / adverse', 'Stronger formal IELTS/PTE adjective'],
    [/\bbig\b/i, 'big', 'substantial / considerable', 'Elevates Lexical Resource score'],
    [/\ba lot of\b/i, 'a lot of', 'a substantial number of / numerous', 'Avoids informal spoken phrasing'],
    [/\bvery important\b/i, 'very important', 'pivotal / crucial', 'More concise high-band collocation'],
    [/\bthing(s)?\b/i, 'things', 'factors / aspects / developments', 'Replaces vague noun with academic vocabulary'],
  ];
  for (const [rx, orig, upg, reason] of swaps) {
    if (rx.test(cleaned) && vocabulary_suggestions.length < 3) {
      vocabulary_suggestions.push({ original: orig, upgraded: upg, reason });
    }
  }
  if (vocabulary_suggestions.length === 0) {
    vocabulary_suggestions.push({
      original: 'Topic-specific precision',
      upgraded: 'Use domain collocations (e.g., "empirical evidence", "mitigate risks", "long-term viability")',
      reason: 'Precise academic collocations distinguish Band 7.0+ scripts.',
    });
  }

  const improvements: string[] = [];
  if (wordCount < targetMin) {
    improvements.push(`Expand your response from ${wordCount} words to at least ${targetMin} words so every part of the prompt is fully developed.`);
  }
  if (!isSwt && paragraphs.length < 3) {
    improvements.push('Divide your writing into clear paragraphs: Introduction/Overview, Body Paragraph 1, Body Paragraph 2, and Conclusion.');
  }
  if (connectorCount < 2) {
    improvements.push('Incorporate cohesive signposts ("However,", "Furthermore,", "In contrast,", "Consequently,") to guide the examiner smoothly.');
  }
  improvements.push('Review the prompt wording once more to ensure every side of the question or key data trend is explicitly addressed.');

  return {
    estimated_score,
    disclaimer: `Practice estimate only — generated by PENTA's writing structure analyzer and not an official ${params.examType} examination score.`,
    summary: `Analysed ${wordCount} words across ${paragraphs.length} paragraph(s) and ${sentences.length} sentence(s). Lexical variety is ${Math.round(lexicalRatio * 100)}% with ${connectorCount} academic linking phrase(s).`,
    criteria: [
      {
        name: 'Task Response / Content',
        score: wordCount >= targetMin ? 'On Target' : 'Needs Expansion',
        comment: `${wordCount} words written (recommended target: ${isSwt ? '35–75 words in 1 sentence' : `${targetMin}+ words`}).`,
      },
      {
        name: 'Coherence & Cohesion',
        score: paragraphs.length >= 3 && connectorCount >= 2 ? 'Clear' : 'Developing',
        comment: `${paragraphs.length} paragraph(s) and ${connectorCount} academic discourse connector(s) detected.`,
      },
      {
        name: 'Lexical Resource / Vocabulary',
        score: `${Math.round(lexicalRatio * 100)}% unique`,
        comment: lexicalRatio >= 0.5 ? 'Varied vocabulary range across the response.' : 'Reduce repetition by introducing synonyms and formal academic collocations.',
      },
      {
        name: 'Grammatical Range & Accuracy',
        score: avgSentenceLen >= 13 ? 'Varied' : 'Simple',
        comment: `Average sentence length is ${Math.round(avgSentenceLen)} words; mix complex and concise sentences for clarity.`,
      },
    ],
    strengths,
    grammar_suggestions,
    vocabulary_suggestions,
    improvements,
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
 * 4. PTE ACADEMIC UNIQUE MOCK TEST GENERATOR (Reading & Language / Listening)
 * ═══════════════════════════════════════════════════════════════════════════ */

export type PteGeneratorModule = 'Reading & Language' | 'Listening';

export interface GeneratedPtePayload {
  slug: string;
  exam_type: 'PTE';
  category: PteGeneratorModule;
  title: string;
  description: string;
  instructions: string;
  duration_minutes: number;
  difficulty: string;
  sections: MockTestSection[];
  questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>>;
  topic_ids: string[];
  generated_by: 'cloud_ai' | 'built_in_engine';
}

interface PtePartBlueprint {
  topicId: string;
  section: MockTestSection;
  questions: Array<Omit<MockTestQuestion, 'id' | 'test_id' | 'section_index'>>;
}

const PTE_READING_PART1_POOL: PtePartBlueprint[] = [
  {
    topicId: 'pte-r1-vertical-farming',
    section: {
      title: 'Part 1: Reading Comprehension & Inference — Aeroponic Urban Farming',
      subtitle: 'Questions 1–5',
      source_reference: 'PTE Academic Practice Format • Unique Generated Set',
      passage:
        'Controlled-environment vertical farms stacked inside repurposed urban warehouses are attracting renewed investment from food-security researchers. Using aeroponic misting nozzles that spray mineral-rich water directly onto suspended plant roots, indoor facilities cut water consumption by up to ninety-five percent compared with open-field agriculture while eliminating agricultural pesticide runoff entirely. Because leafy greens and culinary herbs grow just kilometres from supermarkets, transport spoilage drops dramatically. Nevertheless, agronomists emphasise that high electricity demand for full-spectrum LED arrays currently restricts vertical farming to fast-growing, high-margin crops rather than calorie-dense staples such as wheat, maize or rice.',
    },
    questions: [
      { question_number: 1, question_type: 'mcq', prompt: 'How do aeroponic vertical farms dramatically reduce water usage?', options: ['By collecting rainwater on glass roofs', 'By misting nutrient water directly onto suspended plant roots', 'By growing crops exclusively in desert sand', 'By replacing water with dry mineral powder'], correct_answer: 'By misting nutrient water directly onto suspended plant roots', explanation: 'Aeroponic misting nozzles spray mineral-rich water directly onto suspended roots, cutting water use by up to 95%.', points: 1 },
      { question_number: 2, question_type: 'mcq', prompt: 'Why does transport spoilage fall when vertical farms operate inside cities?', options: ['Produce is frozen before harvesting', 'Crops are grown only a few kilometres from retail supermarkets', 'Supermarkets stop selling leafy greens', 'Trucks drive twice as fast at night'], correct_answer: 'Crops are grown only a few kilometres from retail supermarkets', explanation: 'Growing leafy greens and herbs just kilometres from supermarkets sharply reduces transport spoilage.', points: 1 },
      { question_number: 3, question_type: 'mcq', prompt: 'What currently limits vertical farms from replacing conventional wheat or rice farming?', options: ['Lack of warehouse roofs', 'High electricity demand for full-spectrum LED lighting', 'Excessive pesticide runoff', 'Shortage of urban supermarket shelves'], correct_answer: 'High electricity demand for full-spectrum LED lighting', explanation: 'High electricity costs for LED arrays currently limit vertical farms to fast-growing, high-margin crops.', points: 1 },
      { question_number: 4, question_type: 'mcq', prompt: 'By approximately how much can indoor aeroponic systems cut water consumption compared with open fields?', options: ['Up to 25 percent', 'Up to 50 percent', 'Up to 75 percent', 'Up to 95 percent'], correct_answer: 'Up to 95 percent', explanation: 'The passage states indoor facilities cut water consumption by up to ninety-five percent.', points: 1 },
      { question_number: 5, question_type: 'mcq', prompt: 'Which word is closest in meaning to "repurposed" as used in the first sentence?', options: ['Demolished', 'Adapted for a new use', 'Abandoned permanently', 'Constructed underground'], correct_answer: 'Adapted for a new use', explanation: '"Repurposed" means adapted from an earlier use (warehouses) to a new function (vertical farms).', points: 1 },
    ],
  },
  {
    topicId: 'pte-r1-glacier-archaeology',
    section: {
      title: 'Part 1: Reading Comprehension & Inference — Glacial Archaeology',
      subtitle: 'Questions 1–5',
      source_reference: 'PTE Academic Practice Format • Unique Generated Set',
      passage:
        'As warming summers shrink high-altitude ice patches across Norway, the Alps and the Yukon, archaeologists are racing against time to recover remarkably preserved artefacts emerging from melting snow. Unlike typical soil excavations where wood, leather and woven wool rot within decades, mountain ice acts as a natural deep-freeze, preserving thousand-year-old hunting arrows, birch-bark containers and Iron Age tunics intact. Once exposed to open air and ultraviolet light, however, organic relics deteriorate rapidly. Survey teams therefore monitor satellite melt maps throughout August and September, dispatching alpine recovery crews the moment fragile artefacts surface.',
    },
    questions: [
      { question_number: 1, question_type: 'mcq', prompt: 'Why do wooden and leather artefacts survive so well inside high-altitude ice patches?', options: ['Mountain ice acts as a natural deep-freeze preventing decay', 'Alpine soil contains protective salt layers', 'Ancient hunters coated every arrow in plastic resin', 'High winds blow away all bacteria'], correct_answer: 'Mountain ice acts as a natural deep-freeze preventing decay', explanation: 'Mountain ice acts as a natural deep-freeze, keeping organic materials intact for millennia.', points: 1 },
      { question_number: 2, question_type: 'mcq', prompt: 'Why must glacial archaeologists work urgently once artefacts melt out of the ice?', options: ['Tourists buy them at mountain markets', 'Exposure to open air and UV light causes rapid deterioration', 'Winter snow permanently dissolves metal tools', 'Satellites stop operating after September'], correct_answer: 'Exposure to open air and UV light causes rapid deterioration', explanation: 'Once exposed to open air and ultraviolet light, organic relics deteriorate rapidly.', points: 1 },
      { question_number: 3, question_type: 'mcq', prompt: 'How do survey teams decide when and where to send alpine recovery crews?', options: ['By digging randomly across valleys', 'By monitoring satellite melt maps in late summer', 'By asking ski resorts to melt snow artificially', 'By waiting until mid-winter'], correct_answer: 'By monitoring satellite melt maps in late summer', explanation: 'Teams monitor satellite melt maps throughout August and September.', points: 1 },
      { question_number: 4, question_type: 'mcq', prompt: 'Which of the following is NOT mentioned as an artefact preserved in mountain ice?', options: ['Hunting arrows', 'Birch-bark containers', 'Iron Age tunics', 'Ceramic oil lamps'], correct_answer: 'Ceramic oil lamps', explanation: 'The passage lists hunting arrows, birch-bark containers and Iron Age tunics, not ceramic oil lamps.', points: 1 },
      { question_number: 5, question_type: 'mcq', prompt: 'In this passage, "intact" is closest in meaning to:', options: ['Undamaged and complete', 'Buried underwater', 'Broken into tiny pieces', 'Heavily painted'], correct_answer: 'Undamaged and complete', explanation: '"Intact" means whole and undamaged.', points: 1 },
    ],
  },
];

const PTE_READING_PART2_POOL: PtePartBlueprint[] = [
  {
    topicId: 'pte-r2-collocations-a',
    section: {
      title: 'Part 2: Academic Collocations, Vocabulary & Grammar',
      subtitle: 'Questions 6–10',
      source_reference: 'PTE Academic Practice Format • Unique Generated Set',
      passage:
        'Select the most accurate academic word, collocation or grammatical structure to complete each sentence (PTE Reading & Writing: Fill in the Blanks style).',
    },
    questions: [
      { question_number: 6, question_type: 'mcq', prompt: 'Choose the best collocation: "The policy committee ______ strong reservations about the proposed timeline."', options: ['expressed', 'fabricated', 'spoke out of', 'made saying'], correct_answer: 'expressed', explanation: '"Express reservations" is the standard academic collocation.', points: 1 },
      { question_number: 7, question_type: 'mcq', prompt: 'Choose the grammatically correct sentence:', options: ['Each of the laboratory instruments require annual calibration.', 'Each of the laboratory instruments requires annual calibration.', 'Each of the laboratory instrument requires annual calibration.', 'Each of the laboratory instruments are requiring annual calibration.'], correct_answer: 'Each of the laboratory instruments requires annual calibration.', explanation: 'The singular subject "Each" takes the singular verb "requires".', points: 1 },
      { question_number: 8, question_type: 'mcq', prompt: 'Select the best connector: "______ the modest budget, the engineering cohort built a fully functional solar prototype."', options: ['Despite', 'Although', 'However', 'Because'], correct_answer: 'Despite', explanation: '"Despite" is followed by a noun phrase ("the modest budget").', points: 1 },
      { question_number: 9, question_type: 'mcq', prompt: 'Choose the correct word form: "Consistent sleep schedules contribute ______ to postgraduate academic performance."', options: ['significantly', 'significant', 'significance', 'signify'], correct_answer: 'significantly', explanation: 'The adverb "significantly" modifies the verb "contribute".', points: 1 },
      { question_number: 10, question_type: 'fill_blank', prompt: 'Complete with ONE word: "International applicants must demonstrate English ______ before receiving an unconditional offer." (Hint: p r o f i c i e n c y)', options: [], correct_answer: 'proficiency', explanation: '"English proficiency" is the standard university admissions phrase.', points: 1 },
    ],
  },
  {
    topicId: 'pte-r2-collocations-b',
    section: {
      title: 'Part 2: Academic Collocations, Vocabulary & Grammar',
      subtitle: 'Questions 6–10',
      source_reference: 'PTE Academic Practice Format • Unique Generated Set',
      passage:
        'Select the most accurate academic word, collocation or grammatical structure to complete each sentence (PTE Reading & Writing: Fill in the Blanks style).',
    },
    questions: [
      { question_number: 6, question_type: 'mcq', prompt: 'Choose the best collocation: "Longitudinal datasets help economists ______ reliable conclusions about wage growth."', options: ['draw', 'paint', 'invent', 'lift'], correct_answer: 'draw', explanation: '"Draw conclusions" is the standard academic collocation.', points: 1 },
      { question_number: 7, question_type: 'mcq', prompt: 'Choose the grammatically accurate sentence:', options: ['The number of international applicants have risen sharply this year.', 'The number of international applicants has risen sharply this year.', 'A number of international applicants has risen sharply this year.', 'The number of international applicant has risen sharply this year.'], correct_answer: 'The number of international applicants has risen sharply this year.', explanation: '"The number of..." takes a singular verb ("has risen").', points: 1 },
      { question_number: 8, question_type: 'mcq', prompt: 'Select the right discourse marker: "Renewable capacity expanded rapidly; ______, grid storage infrastructure lagged behind."', options: ['nevertheless', 'unless', 'despite', 'during'], correct_answer: 'nevertheless', explanation: '"Nevertheless" links two contrasting independent clauses after a semicolon.', points: 1 },
      { question_number: 9, question_type: 'mcq', prompt: 'Choose the correct word form: "Peer-reviewed journals enforce strict ethical standards to guarantee data ______."', options: ['integrity', 'integral', 'integrate', 'integrating'], correct_answer: 'integrity', explanation: 'The noun "integrity" forms the collocation "data integrity".', points: 1 },
      { question_number: 10, question_type: 'fill_blank', prompt: 'Complete with ONE word: "Scholarship deadlines are strictly ______; late submissions are not considered." (Hint: e n f o r c e d)', options: [], correct_answer: 'enforced', explanation: '"Strictly enforced" is the standard formal collocation.', points: 1 },
    ],
  },
];

const PTE_LISTENING_POOL: PtePartBlueprint[] = [
  {
    topicId: 'pte-l-urban-trees',
    section: {
      title: 'Part 1: Lecture on Urban Tree Canopies and Mental Recovery',
      subtitle: 'Questions 1–3',
      source_reference: 'PTE Academic Listening Format • Unique Generated Set',
      audio_script:
        'Environmental psychologists investigating stress in high-density cities have found that even brief visual contact with street trees measurably lowers heart rates and restores directed attention. In a controlled field trial across three European capitals, commuters who walked for twenty minutes along tree-lined avenues scored eighteen percent higher on working-memory tasks than peers walking the same distance beside blank concrete walls. Researchers emphasise that equitable canopy distribution matters deeply: lower-income districts frequently have half the tree cover of affluent suburbs, compounding heat exposure during summer heatwaves.',
      passage: 'Play the lecture audio above and answer Questions 1–3 (Highlight Correct Summary & MCQ).',
    },
    questions: [
      { question_number: 1, question_type: 'mcq', prompt: 'Highlight Correct Summary: Which summary best reflects the lecture?', options: ['Walking along concrete roads improves working memory by 18 percent.', 'Brief exposure to urban trees improves mental recovery and memory, making fair tree distribution across all neighbourhoods an important equity issue.', 'Affluent suburbs should remove street trees to prevent heatwaves.', 'Urban parks only benefit residents who jog for two hours daily.'], correct_answer: 'Brief exposure to urban trees improves mental recovery and memory, making fair tree distribution across all neighbourhoods an important equity issue.', explanation: 'The lecture links tree-lined walks to cognitive recovery and stresses equitable canopy distribution.', points: 1 },
      { question_number: 2, question_type: 'mcq', prompt: 'How much higher did tree-lined walkers score on working-memory tasks?', options: ['8 percent', '18 percent', '28 percent', '50 percent'], correct_answer: '18 percent', explanation: 'They scored eighteen percent higher than peers walking beside concrete walls.', points: 1 },
      { question_number: 3, question_type: 'mcq', prompt: 'What social concern do researchers raise about urban tree cover?', options: ['Trees grow too quickly in winter', 'Lower-income districts often have half the tree canopy of wealthier suburbs', 'Commuters dislike shaded pavements', 'Trees block mobile phone reception'], correct_answer: 'Lower-income districts often have half the tree canopy of wealthier suburbs', explanation: 'Lower-income districts often have half the tree cover, compounding summer heat exposure.', points: 1 },
    ],
  },
  {
    topicId: 'pte-l-ocean-desalination',
    section: {
      title: 'Part 2: Engineering Briefing on Solar Desalination & Brine Recovery',
      subtitle: 'Questions 4–6',
      source_reference: 'PTE Academic Listening Format • Unique Generated Set',
      audio_script:
        'Coastal desalination plants supply vital drinking water to arid nations, yet conventional reverse-osmosis facilities consume vast amounts of fossil-fuel electricity and pump concentrated salty brine back into shallow coastal waters, threatening marine seagrass and fish larvae. Chemical engineers are now pairing solar-powered membranes with zero-liquid-discharge brine mining. Instead of dumping waste brine into the sea, recovery units extract commercially valuable magnesium, lithium and industrial salts, transforming an environmental disposal headache into a circular revenue stream.',
      passage: 'Play the engineering briefing above and answer Questions 4–6.',
    },
    questions: [
      { question_number: 4, question_type: 'mcq', prompt: 'Highlight Correct Summary: Which statement best summarises the briefing?', options: ['Desalination plants no longer produce any salty brine.', 'Pairing solar desalination with brine mining reduces marine pollution while recovering valuable minerals such as magnesium and lithium.', 'Engineers plan to ban all reverse-osmosis drinking-water plants.', 'Shallow coastal seagrass thrives on concentrated waste brine.'], correct_answer: 'Pairing solar desalination with brine mining reduces marine pollution while recovering valuable minerals such as magnesium and lithium.', explanation: 'Solar membranes + zero-liquid-discharge brine mining cut marine harm and extract valuable minerals.', points: 1 },
      { question_number: 5, question_type: 'mcq', prompt: 'What marine harm is associated with dumping concentrated brine into shallow coastal waters?', options: ['It threatens marine seagrass and fish larvae', 'It freezes coastal harbours', 'It lowers ocean salt levels', 'It causes underwater earthquakes'], correct_answer: 'It threatens marine seagrass and fish larvae', explanation: 'Concentrated brine threatens marine seagrass and fish larvae.', points: 1 },
      { question_number: 6, question_type: 'mcq', prompt: 'Which valuable minerals are mentioned as recoverable from desalination brine?', options: ['Gold and silver', 'Magnesium and lithium', 'Iron and coal', 'Copper and tin'], correct_answer: 'Magnesium and lithium', explanation: 'Recovery units extract magnesium, lithium and industrial salts.', points: 1 },
    ],
  },
];

export function generateBuiltInPteTest(params: {
  module: PteGeneratorModule;
  seenTopics?: string[];
}): GeneratedPtePayload {
  const seen = new Set(params.seenTopics ?? []);
  const shortId = crypto.randomBytes(4).toString('hex');
  const setNumber = (params.seenTopics?.length ?? 0) + 2;

  if (params.module === 'Reading & Language') {
    const p1Candidates = PTE_READING_PART1_POOL.filter((p) => !seen.has(p.topicId));
    const p1 = (p1Candidates.length > 0 ? p1Candidates : PTE_READING_PART1_POOL)[
      Math.floor(Math.random() * (p1Candidates.length > 0 ? p1Candidates.length : PTE_READING_PART1_POOL.length))
    ];
    const p2Candidates = PTE_READING_PART2_POOL.filter((p) => !seen.has(p.topicId));
    const p2 = (p2Candidates.length > 0 ? p2Candidates : PTE_READING_PART2_POOL)[
      Math.floor(Math.random() * (p2Candidates.length > 0 ? p2Candidates.length : PTE_READING_PART2_POOL.length))
    ];

    const questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> = [];
    let qNum = 1;
    [p1, p2].forEach((mod, sIdx) => {
      for (const q of mod.questions) {
        questions.push({ ...q, section_index: sIdx, question_number: qNum++ });
      }
    });

    return {
      slug: `ai-gen-pte-reading-${shortId}`,
      exam_type: 'PTE',
      category: 'Reading & Language',
      title: `PTE Academic Reading & Grammar — Unique Set #${setNumber}`,
      description:
        'Freshly assembled PTE Academic Reading comprehension, academic collocations, and grammar accuracy test scored on the 10–90 practice scale.',
      instructions:
        'Complete all 10 PTE Academic practice questions within 18 minutes. Scores are unofficial PENTA practice estimates (10–90 scale).',
      duration_minutes: 18,
      difficulty: 'Intermediate–Advanced',
      sections: [p1.section, p2.section],
      questions,
      topic_ids: [p1.topicId, p2.topicId],
      generated_by: 'built_in_engine',
    };
  }

  // PTE Listening (2 fresh parts, 6 questions, 12 mins)
  const chosen = [...PTE_LISTENING_POOL];
  const questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> = [];
  let qNum = 1;
  chosen.forEach((mod, sIdx) => {
    for (const q of mod.questions) {
      questions.push({ ...q, section_index: sIdx, question_number: qNum++ });
    }
  });

  return {
    slug: `ai-gen-pte-listening-${shortId}`,
    exam_type: 'PTE',
    category: 'Listening',
    title: `PTE Academic Listening & Summary — Unique Set #${setNumber}`,
    description:
      'Freshly assembled PTE Academic Listening Highlight Correct Summary and comprehension tasks scored on the 10–90 practice scale.',
    instructions:
      'Play the lecture audio in each part and answer all 6 questions within 12 minutes. Scores are unofficial PENTA practice estimates (10–90 scale).',
    duration_minutes: 12,
    difficulty: 'Upper-Intermediate',
    sections: chosen.map((c) => c.section),
    questions,
    topic_ids: chosen.map((c) => c.topicId),
    generated_by: 'built_in_engine',
  };
}
