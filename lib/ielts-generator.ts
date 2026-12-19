import crypto from 'node:crypto';
import type { MockTest, MockTestQuestion, MockTestSection } from './types';
import { BRITISH_COUNCIL_IELTS_TESTS } from './ielts-mock-data';

export type IeltsGeneratorModule = 'Academic Reading' | 'Listening';

export interface GeneratedTestPayload {
  slug: string;
  exam_type: 'IELTS';
  category: IeltsGeneratorModule;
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

interface ModuleBlueprint {
  topicId: string;
  theme: 'science' | 'society' | 'history' | 'education';
  section: MockTestSection;
  questions: Array<Omit<MockTestQuestion, 'id' | 'test_id' | 'section_index'>>;
}

function stripBaseIds(
  testSlug: string,
  sectionIndex: number,
  topicId: string,
  theme: ModuleBlueprint['theme']
): ModuleBlueprint {
  const base = BRITISH_COUNCIL_IELTS_TESTS.find((t) => t.slug === testSlug)!;
  const sec = base.sections[sectionIndex];
  const qs = base.questions
    .filter((q) => q.section_index === sectionIndex)
    .map((q) => ({
      question_number: q.question_number,
      question_type: q.question_type,
      prompt: q.prompt,
      options: q.options,
      correct_answer: q.correct_answer ?? '',
      explanation: q.explanation ?? '',
      points: q.points || 1,
    }));
  return { topicId, theme, section: sec, questions: qs };
}

/* ═══════════════════════════════════════════════════════════════════════════
 * ACADEMIC READING MODULE POOLS (British Council 3-Passage / 40-Q Format)
 * Each Passage 1 = Q1–13 (TFNG + ONE WORD ONLY Note Completion)
 * Each Passage 2 = Q14–26 (A–F Matching + MCQ A–D + ONE WORD ONLY Summary)
 * Each Passage 3 = Q27–40 (MCQ A–D + YES/NO/NG + ONE WORD ONLY Summary)
 * ═══════════════════════════════════════════════════════════════════════════ */

const READING_PASSAGE_1_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-academic-reading-practice-1', 0, 'r1-underground-cisterns', 'history'),
  {
    topicId: 'r1-natural-indigo',
    theme: 'history',
    section: {
      title: 'Reading Passage 1: The History and Revival of Natural Indigo Dyeing',
      subtitle: 'Questions 1–13 • Spend about 20 minutes on Questions 1–13',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 1,
          to: 6,
          title: 'Questions 1–6',
          instruction:
            'Do the following statements agree with the information given in Reading Passage 1? Choose TRUE, FALSE, or NOT GIVEN.',
        },
        {
          from: 7,
          to: 13,
          title: 'Questions 7–13',
          instruction:
            'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `THE HISTORY AND REVIVAL OF NATURAL INDIGO DYEING

Few pigments in human history have commanded the economic power and cultural prestige of indigo. Extracted from the leaves of subtropical legumes belonging to the genus Indigofera—as well as woad in temperate Europe and Persicaria tinctoria in East Asia—natural indigo produced a deep, lightfast blue that resisted fading far better than competing plant dyes. Archaeological textiles unearthed in Peru show indigo-dyed cotton threads dating back more than 6,000 years, while ancient workshops in the Indus Valley traded compressed dye cakes across the Arabian Sea to Mesopotamian merchants.

Preparing natural indigo requires an unusual sequence of chemical transformations because the blue molecule, indigotin, does not dissolve in ordinary water. Traditional dyers first soaked harvested leaves in warm brick vats until microbial fermentation released a colourless precursor. Workers then beat the liquid vigorously with wooden paddles to introduce oxygen, turning the mixture deep blue as insoluble particles settled to the bottom. Once drained and dried into solid blocks, the pigment still could not bind directly to cloth until a second alkaline reduction bath stripped away oxygen, creating a yellowish-green solution. Only when dipped fabric emerged into open air did oxygen re-enter the fibres, locking the brilliant blue inside.

By the seventeenth and eighteenth centuries, European demand for indigo-dyed woollen uniforms and maritime cloth reshaped colonial agriculture across South Asia and the Americas. Commercial plantations in Bengal generated enormous profits for trading companies, yet often inflicted severe hardship on tenant farmers forced to cultivate indigo instead of subsistence rice crops. That lucrative natural trade collapsed almost overnight after 1897, when German chemist Adolf von Baeyer's laboratory synthesis was scaled into industrial production using petroleum-derived aniline. Within two decades, synthetic indigo—cheaper, uniform in shade and immune to monsoon failures—captured over ninety percent of the global textile market.

For most of the twentieth century, synthetic indigo dominated the booming denim industry, colouring billions of pairs of jeans worldwide. However, environmental audits in recent decades exposed the heavy ecological toll of industrial dyeing: conventional synthetic indigo relies on petrochemical feedstocks and requires harsh chemical reducing agents such as sodium hydrosulphite, which leave corrosive residues in factory wastewater. In several major textile hubs, untreated dye effluent has degraded river oxygen levels and damaged downstream fisheries.

In response, textile scientists and artisan cooperatives are pioneering a revival of plant-based indigo adapted to modern manufacturing. Rather than reviving labour-intensive plantation systems, researchers in Japan, India and El Salvador are cultivating Indigofera as a nitrogen-fixing rotational crop that actually replenishes soil fertility between grain harvests. Meanwhile, biotechnology laboratories have engineered bacteria capable of fermenting plant sugars into bio-indigo without petroleum inputs, and ultrasonic dye baths now allow yarns to absorb pigment using a fraction of the water required by older industrial vats.

Natural indigo still faces practical obstacles before it can rival synthetic volume: plant yields fluctuate with rainfall, and achieving perfectly uniform colour across massive commercial batches demands skilled monitoring. Yet fashion houses targeting sustainability-conscious consumers increasingly treat subtle tonal variations not as defects, but as hallmarks of authenticity. Far from remaining a museum craft, botanical indigo is re-emerging at the intersection of agricultural stewardship and green chemistry.`,
    },
    questions: [
      {
        question_number: 1,
        question_type: 'true_false_ng',
        prompt: 'Indigo pigment can only be extracted from a single plant species native to South Asia.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation: 'Paragraph 1 states indigo was extracted from Indigofera, woad in temperate Europe, and Persicaria tinctoria in East Asia.',
        points: 1,
      },
      {
        question_number: 2,
        question_type: 'true_false_ng',
        prompt: 'Indigo-dyed cotton fabrics over six thousand years old have been discovered in Peru.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation: 'Paragraph 1 notes archaeological textiles unearthed in Peru show indigo-dyed cotton threads dating back more than 6,000 years.',
        points: 1,
      },
      {
        question_number: 3,
        question_type: 'true_false_ng',
        prompt: 'Indigotin dissolves easily in plain cold water before any fermentation occurs.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation: 'Paragraph 2 explicitly states "the blue molecule, indigotin, does not dissolve in ordinary water."',
        points: 1,
      },
      {
        question_number: 4,
        question_type: 'true_false_ng',
        prompt: 'Tenant farmers in colonial Bengal voluntarily switched from rice to indigo because it paid higher wages.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation: 'Paragraph 3 states plantations inflicted severe hardship on tenant farmers "forced to cultivate indigo instead of subsistence rice crops."',
        points: 1,
      },
      {
        question_number: 5,
        question_type: 'true_false_ng',
        prompt: 'Adolf von Baeyer received a Nobel Prize specifically for inventing synthetic blue jeans.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation: 'Paragraph 3 mentions Baeyer’s laboratory synthesis being scaled in 1897, but makes no mention of a Nobel Prize or blue jeans.',
        points: 1,
      },
      {
        question_number: 6,
        question_type: 'true_false_ng',
        prompt: 'Modern Indigofera cultivation can help restore soil nutrients when planted between cereal harvests.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation: 'Paragraph 5 states Indigofera is cultivated as "a nitrogen-fixing rotational crop that actually replenishes soil fertility between grain harvests."',
        points: 1,
      },
      {
        question_number: 7,
        question_type: 'fill_blank',
        prompt: 'Ancient Indus Valley workshops exported compressed indigo dye ______ across the Arabian Sea. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'cakes',
        explanation: 'Paragraph 1 mentions ancient Indus Valley workshops traded "compressed dye cakes".',
        points: 1,
      },
      {
        question_number: 8,
        question_type: 'fill_blank',
        prompt: 'Traditional dyers beat fermented liquid with wooden ______ to mix oxygen into the vat. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'paddles',
        explanation: 'Paragraph 2 describes beating the liquid vigorously with wooden paddles.',
        points: 1,
      },
      {
        question_number: 9,
        question_type: 'fill_blank',
        prompt: 'Fabric turns bright blue only after leaving the reduction bath and making contact with open ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'air',
        explanation: 'Paragraph 2 explains "Only when dipped fabric emerged into open air did oxygen re-enter the fibres".',
        points: 1,
      },
      {
        question_number: 10,
        question_type: 'fill_blank',
        prompt: 'After 1897, industrial synthetic indigo was manufactured from petroleum-derived ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'aniline',
        explanation: 'Paragraph 3 cites industrial production using "petroleum-derived aniline".',
        points: 1,
      },
      {
        question_number: 11,
        question_type: 'fill_blank',
        prompt: 'Untreated synthetic dye wastewater has lowered river oxygen levels and harmed downstream ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'fisheries',
        explanation: 'Paragraph 4 reports untreated dye effluent "damaged downstream fisheries".',
        points: 1,
      },
      {
        question_number: 12,
        question_type: 'fill_blank',
        prompt: 'Biotechnology labs have engineered ______ that ferment plant sugars into bio-indigo. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'bacteria',
        explanation: 'Paragraph 5 states laboratories "have engineered bacteria capable of fermenting plant sugars into bio-indigo".',
        points: 1,
      },
      {
        question_number: 13,
        question_type: 'fill_blank',
        prompt: 'Many modern sustainability-focused brands view slight tonal variations as signs of ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'authenticity',
        explanation: 'Paragraph 6 notes fashion houses treat subtle variations "as hallmarks of authenticity".',
        points: 1,
      },
    ],
  },
  {
    topicId: 'r1-ice-houses',
    theme: 'history',
    section: {
      title: 'Reading Passage 1: The Architecture of Ice Houses Before Mechanical Refrigeration',
      subtitle: 'Questions 1–13 • Spend about 20 minutes on Questions 1–13',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 1,
          to: 6,
          title: 'Questions 1–6',
          instruction:
            'Do the following statements agree with the information given in Reading Passage 1? Choose TRUE, FALSE, or NOT GIVEN.',
        },
        {
          from: 7,
          to: 13,
          title: 'Questions 7–13',
          instruction:
            'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `THE ARCHITECTURE OF ICE HOUSES BEFORE MECHANICAL REFRIGERATION

Long before electric compressors hummed in kitchen refrigerators, engineers across desert kingdoms and temperate empires mastered the art of harvesting winter ice and preserving it through scorching summers. In ancient Persia, conical mud-brick domes known as yakhchals—literally "ice pits"—rose up to eighteen metres above the desert floor while plunging deep underground. Constructed from a dense, water-resistant mortar called sarooj, made of sand, clay, egg whites, lime and goat hair, their thick walls insulated subterranean ice chambers even when midday temperatures outside exceeded forty degrees Celsius.

Persian ice makers did not rely exclusively on mountain snow carried by mule trains. Beside each yakhchal stood a tall east-west shading wall protecting shallow reflection pools from daytime sun. On clear winter nights, water channelled from underground qanat canals froze rapidly across these thin basins through nocturnal radiative cooling into the dry desert sky. Workers broke the ice sheets before dawn and stacked them inside the dome, separating layers with dry straw so blocks would not fuse into an immovable mass.

In Europe and North America, subterranean brick ice houses became status symbols on aristocratic estates during the seventeenth and eighteenth centuries. Architects sited them on north-facing slopes shaded by deciduous trees, digging egg-shaped chambers lined with double brick walls packed with sawdust or peat. Equally vital was drainage: because meltwater conducts heat far faster than dry air and rapidly erodes remaining ice, builders installed wooden duckboards above deep gravel sumps to carry liquid runoff away immediately.

During the nineteenth century, the ice trade expanded from local estates into an astonishing global shipping industry. Boston entrepreneur Frederic Tudor, initially mocked as the "Ice King", discovered that thick freshwater ice sawn from frozen New England ponds could survive voyages across the equator if packed tightly inside double-hulled ships insulated with pine sawdust. By the 1850s, clipper ships routinely delivered crisp Massachusetts ice to Calcutta, Bombay, Havana and Rio de Janeiro, transforming tropical medicine, food preservation and urban refreshment.

Natural ice harvesting reached its zenith around 1900, employing tens of thousands of seasonal workers equipped with horse-drawn ice ploughs and iron tongs. Yet two converging pressures brought the industry to an abrupt close. First, industrial pollution contaminated many lowland rivers and ponds near expanding cities, raising legitimate public health fears over waterborne bacteria trapped inside harvested blocks. Second, vapour-compression ice plants—capable of manufacturing crystal-clear artificial ice indoors regardless of weather—proved far more reliable after warm winters disrupted natural harvests.

Today, architectural historians and passive-cooling researchers study surviving yakhchals and estate ice houses with renewed admiration. Their principles—thermal mass, nocturnal sky radiation, strategic shading and low-energy underground insulation—are informing contemporary zero-carbon cold storage warehouses for rural farmers in hot regions where grid electricity remains costly or intermittent.`,
    },
    questions: [
      {
        question_number: 1,
        question_type: 'true_false_ng',
        prompt: 'Persian yakhchals were built entirely above ground without any subterranean storage chamber.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation: 'Paragraph 1 states yakhchals rose above the floor "while plunging deep underground" with subterranean ice chambers.',
        points: 1,
      },
      {
        question_number: 2,
        question_type: 'true_false_ng',
        prompt: 'Persian ice makers always transported all of their ice down from snow-covered mountains.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation: 'Paragraph 2 explains they did not rely exclusively on mountain snow; they also froze canal water overnight in shallow pools.',
        points: 1,
      },
      {
        question_number: 3,
        question_type: 'true_false_ng',
        prompt: 'Standing meltwater inside an ice house speeds up the melting of the remaining stored ice.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation: 'Paragraph 3 confirms "meltwater conducts heat far faster than dry air and rapidly erodes remaining ice".',
        points: 1,
      },
      {
        question_number: 4,
        question_type: 'true_false_ng',
        prompt: 'Frederic Tudor was the first merchant to sell ice cream commercially in Boston.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation: 'Paragraph 4 describes Tudor shipping pond ice globally, with no mention of him selling ice cream in Boston.',
        points: 1,
      },
      {
        question_number: 5,
        question_type: 'true_false_ng',
        prompt: 'Concerns about polluted rivers and ponds contributed to the decline of natural ice harvesting.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation: 'Paragraph 5 states industrial pollution contaminated lowland rivers and ponds, raising public health fears.',
        points: 1,
      },
      {
        question_number: 6,
        question_type: 'true_false_ng',
        prompt: 'Modern passive-cooling designers are adapting historical ice-house principles for rural agricultural storage.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation: 'Paragraph 6 confirms their principles are informing "contemporary zero-carbon cold storage warehouses for rural farmers".',
        points: 1,
      },
      {
        question_number: 7,
        question_type: 'fill_blank',
        prompt: 'Yakhchal walls were built with a waterproof mortar called ______ made from clay, sand, lime, egg whites and goat hair. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'sarooj',
        explanation: 'Paragraph 1 identifies the dense water-resistant mortar as sarooj.',
        points: 1,
      },
      {
        question_number: 8,
        question_type: 'fill_blank',
        prompt: 'Workers placed layers of dry ______ between stored ice sheets so the blocks would not stick together. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'straw',
        explanation: 'Paragraph 2 mentions separating layers with dry straw.',
        points: 1,
      },
      {
        question_number: 9,
        question_type: 'fill_blank',
        prompt: 'European estate architects positioned ice houses on north-facing slopes beneath ______ trees. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'deciduous',
        explanation: 'Paragraph 3 states they sited them on north-facing slopes shaded by deciduous trees.',
        points: 1,
      },
      {
        question_number: 10,
        question_type: 'fill_blank',
        prompt: 'Wooden ______ were placed above gravel sumps to keep meltwater drained away from ice blocks. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'duckboards',
        explanation: 'Paragraph 3 states builders installed "wooden duckboards above deep gravel sumps".',
        points: 1,
      },
      {
        question_number: 11,
        question_type: 'fill_blank',
        prompt: 'Frederic Tudor insulated ships crossing the equator using pine ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'sawdust',
        explanation: 'Paragraph 4 states double-hulled ships were insulated with pine sawdust.',
        points: 1,
      },
      {
        question_number: 12,
        question_type: 'fill_blank',
        prompt: 'Around 1900, seasonal harvesters cut ice using horse-drawn ice ploughs and iron ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'tongs',
        explanation: 'Paragraph 5 describes workers equipped with horse-drawn ice ploughs and iron tongs.',
        points: 1,
      },
      {
        question_number: 13,
        question_type: 'fill_blank',
        prompt: 'Polluted river ice created fears about waterborne ______ trapped inside frozen blocks. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'bacteria',
        explanation: 'Paragraph 5 cites public health fears over "waterborne bacteria trapped inside harvested blocks".',
        points: 1,
      },
    ],
  },
];

const READING_PASSAGE_2_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-academic-reading-practice-1', 1, 'r2-mycorrhizal-networks', 'science'),
  {
    topicId: 'r2-urban-acoustics',
    theme: 'society',
    section: {
      title: 'Reading Passage 2: Urban Acoustic Ecology — Designing Quieter Cities',
      subtitle: 'Questions 14–26 • Spend about 20 minutes on Questions 14–26',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 14,
          to: 19,
          title: 'Questions 14–19',
          instruction:
            'Reading Passage 2 has six paragraphs, A–F. Which paragraph contains the following information? Select the correct letter, A–F. NB: You may use any letter more than once.',
        },
        {
          from: 20,
          to: 23,
          title: 'Questions 20–23',
          instruction: 'Choose the correct letter, A, B, C or D.',
        },
        {
          from: 24,
          to: 26,
          title: 'Questions 24–26',
          instruction:
            'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `URBAN ACOUSTIC ECOLOGY: DESIGNING QUIETER CITIES

A
For much of modern urban history, city noise was treated merely as an inevitable annoyance—a sign of commercial vitality rather than a public health hazard. Over the past twenty years, however, epidemiological studies across Europe and East Asia have overturned that assumption. Chronic exposure to traffic and aircraft noise above fifty-five decibels triggers persistent surges in stress hormones such as cortisol and adrenaline, even while residents are asleep. Long-term cohorts tracked by the World Health Organization link elevated nighttime road noise to heightened risks of hypertension, cardiovascular disease and impaired reading comprehension among primary school pupils studying near major highways.

B
Traditional noise-control engineering focused almost exclusively on blocking decibels after they were generated, erecting concrete highway barriers or sealing apartment windows with triple glazing. While these defensive measures lower indoor sound pressure, acoustic ecologists argue they overlook a deeper truth: human well-being depends not only on how loud a city is, but on the qualitative character of its soundscape. A bustling courtyard filled with footsteps, conversation and flowing fountain water at sixty decibels is routinely rated as pleasant and restorative, whereas a solitary low-frequency diesel generator humming at fifty decibels provokes intense irritation.

C
One of the most promising shifts in acoustic urbanism begins beneath commuters' wheels. Above fifty kilometres per hour, the dominant source of car noise is no longer the engine—meaning electric vehicles alone do not silence expressways—but aerodynamic friction between rubber tyres and road asphalt. In the Netherlands and Japan, civil engineers have laid porous double-layer asphalt containing microscopic air cavities that absorb tyre vibration before it radiates outward. Field trials demonstrate that quiet pavements can reduce highway noise by four to six decibels, roughly equivalent to halving total traffic volume, though pores require periodic pressure-washing to prevent winter grit from clogging them.

D
Architects are simultaneously rethinking the hard, reflective surfaces that turn narrow downtown streets into reverberant canyons. Flat glass facades and polished concrete plazas bounce sound waves repeatedly between buildings, amplifying sirens and delivery trucks. By introducing angled balconies, textured terracotta cladding and densely planted green facades, designers scatter and absorb acoustic energy before it reaches upper-floor bedrooms. In Zurich, municipal housing guidelines now encourage "quiet-side" floor plans in which kitchens and stairwells face busy boulevards while sleeping quarters open exclusively onto sheltered interior courtyards.

E
Landscape architects have also harnessed acoustic masking—the deliberate use of natural sounds to draw human attention away from mechanical rumble. Water features tuned to produce broadband frequencies resembling gentle rainfall effectively disguise distant tyre hiss in pocket parks, while diverse native shrub plantings attract songbirds whose melodies restore cognitive focus. Crucially, acoustic masking does not erase background decibels on a meter; instead, it shifts perception from threat-associated mechanical noise to biophilic cues that signal safety.

F
Implementing city-wide soundscape planning nevertheless collides with municipal budgets and competing priorities. Porous asphalt wears down faster under heavy freight trucks than dense tarmac, and acoustic retrofits rarely attract the political visibility of new metro lines or iconic bridges. Yet economists calculating avoided healthcare expenses and higher residential productivity argue that acoustic silence is an undervalued civic asset. As urban densities climb in the coming decades, designing cities for the ear may prove just as vital to liveability as designing them for the eye.`,
    },
    questions: [
      {
        question_number: 14,
        question_type: 'mcq',
        prompt: 'Which paragraph explains why electric cars alone will not eliminate high-speed highway noise?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'C',
        explanation: 'Paragraph C notes that above 50 km/h, tyre-asphalt friction dominates over engine noise, so electric cars alone do not silence expressways.',
        points: 1,
      },
      {
        question_number: 15,
        question_type: 'mcq',
        prompt: 'Which paragraph cites medical evidence linking nighttime traffic noise to heart problems and children’s reading difficulties?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'A',
        explanation: 'Paragraph A cites WHO cohorts linking nighttime road noise to hypertension, cardiovascular disease and impaired reading comprehension.',
        points: 1,
      },
      {
        question_number: 16,
        question_type: 'mcq',
        prompt: 'Which paragraph describes an apartment layout rule that separates bedrooms from noisy main roads?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'D',
        explanation: 'Paragraph D describes Zurich’s "quiet-side" floor plans placing sleeping quarters onto sheltered interior courtyards.',
        points: 1,
      },
      {
        question_number: 17,
        question_type: 'mcq',
        prompt: 'Which paragraph explains how natural water sounds alter human perception without reducing measured decibel levels?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'E',
        explanation: 'Paragraph E explains acoustic masking does not erase background decibels on a meter, but shifts perception to biophilic cues.',
        points: 1,
      },
      {
        question_number: 18,
        question_type: 'mcq',
        prompt: 'Which paragraph contrasts a pleasant 60-decibel courtyard with an irritating 50-decibel generator?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'B',
        explanation: 'Paragraph B compares a 60 dB bustling courtyard with a 50 dB low-frequency diesel generator.',
        points: 1,
      },
      {
        question_number: 19,
        question_type: 'mcq',
        prompt: 'Which paragraph highlights durability and funding obstacles facing quiet road surfaces?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'F',
        explanation: 'Paragraph F notes porous asphalt wears down faster under heavy freight trucks and lacks political visibility.',
        points: 1,
      },
      {
        question_number: 20,
        question_type: 'mcq',
        prompt: 'According to Paragraph A, how does chronic traffic noise affect sleeping residents?',
        options: [
          'A. It permanently damages outer ear drums within one week.',
          'B. It triggers ongoing releases of stress hormones such as cortisol and adrenaline.',
          'C. It only affects residents who leave bedroom windows wide open.',
          'D. It improves concentration during morning commutes.',
        ],
        correct_answer: 'B. It triggers ongoing releases of stress hormones such as cortisol and adrenaline.',
        explanation: 'Paragraph A states chronic exposure above 55 dB triggers persistent surges in cortisol and adrenaline even during sleep.',
        points: 1,
      },
      {
        question_number: 21,
        question_type: 'mcq',
        prompt: 'What maintenance step is needed to keep porous quiet pavements working effectively in Paragraph C?',
        options: [
          'A. Repaving the highway every three months',
          'B. Banning all passenger cars during winter',
          'C. Periodic pressure-washing to clear winter grit from air cavities',
          'D. Coating the surface with smooth liquid glass',
        ],
        correct_answer: 'C. Periodic pressure-washing to clear winter grit from air cavities',
        explanation: 'Paragraph C states "pores require periodic pressure-washing to prevent winter grit from clogging them."',
        points: 1,
      },
      {
        question_number: 22,
        question_type: 'mcq',
        prompt: 'Why do narrow downtown streets with flat glass facades amplify emergency sirens?',
        options: [
          'A. Flat reflective surfaces bounce sound waves repeatedly between buildings.',
          'B. Glass conducts sound faster than open air.',
          'C. Sirens automatically increase volume near skyscrapers.',
          'D. Underground subway tunnels vent noise upward.',
        ],
        correct_answer: 'A. Flat reflective surfaces bounce sound waves repeatedly between buildings.',
        explanation: 'Paragraph D explains flat glass facades and polished plazas bounce sound waves repeatedly, turning streets into reverberant canyons.',
        points: 1,
      },
      {
        question_number: 23,
        question_type: 'mcq',
        prompt: 'What argument do economists make in Paragraph F in favour of soundscape investments?',
        options: [
          'A. Quiet cities require fewer street lamps at night.',
          'B. Lower healthcare costs and higher resident productivity justify spending on acoustic design.',
          'C. Porous asphalt lasts twice as long as concrete under freight traffic.',
          'D. Acoustic barriers generate direct toll revenue for municipalities.',
        ],
        correct_answer: 'B. Lower healthcare costs and higher resident productivity justify spending on acoustic design.',
        explanation: 'Paragraph F notes economists calculating avoided healthcare expenses and higher residential productivity view silence as an undervalued civic asset.',
        points: 1,
      },
      {
        question_number: 24,
        question_type: 'fill_blank',
        prompt: 'Porous double-layer asphalt contains tiny air ______ that absorb tyre vibration. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'cavities',
        explanation: 'Paragraph C mentions "microscopic air cavities that absorb tyre vibration".',
        points: 1,
      },
      {
        question_number: 25,
        question_type: 'fill_blank',
        prompt: 'Architects use angled balconies, vegetated walls and textured ______ cladding to scatter street noise. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'terracotta',
        explanation: 'Paragraph D lists "angled balconies, textured terracotta cladding and densely planted green facades".',
        points: 1,
      },
      {
        question_number: 26,
        question_type: 'fill_blank',
        prompt: 'Planting diverse native shrubs in urban parks attracts ______ whose songs aid mental recovery. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'songbirds',
        explanation: 'Paragraph E states diverse native shrub plantings attract songbirds whose melodies restore cognitive focus.',
        points: 1,
      },
    ],
  },
  {
    topicId: 'r2-circadian-architecture',
    theme: 'science',
    section: {
      title: 'Reading Passage 2: Chronobiology and Circadian Architecture',
      subtitle: 'Questions 14–26 • Spend about 20 minutes on Questions 14–26',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 14,
          to: 19,
          title: 'Questions 14–19',
          instruction:
            'Reading Passage 2 has six paragraphs, A–F. Which paragraph contains the following information? Select the correct letter, A–F. NB: You may use any letter more than once.',
        },
        {
          from: 20,
          to: 23,
          title: 'Questions 20–23',
          instruction: 'Choose the correct letter, A, B, C or D.',
        },
        {
          from: 24,
          to: 26,
          title: 'Questions 24–26',
          instruction:
            'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `CHRONOBIOLOGY AND CIRCADIAN ARCHITECTURE

A
For ninety-nine percent of human evolutionary history, our daily biology was synchronised by a single reliable metronome: the rising and setting of the sun. Bright, blue-enriched morning daylight suppressed sleep-inducing melatonin and elevated alertness, while amber twilight and deep darkness signalled the brain to initiate cellular repair. Today, however, office workers and urban students spend roughly ninety percent of their waking hours indoors under static artificial illumination—environments that chronobiologists describe as "biological twilight", too dim during the morning to anchor internal clocks and far too bright late at night.

B
The physiological mechanism explaining why indoor lighting disrupts sleep was only uncovered around the turn of the twenty-first century. Alongside classic rods and cones responsible for visual images, scientists identified a third class of retinal photoreceptor called intrinsically photosensitive retinal ganglion cells (ipRGCs). Packed with a pigment named melanopsin, these cells do not help us read text or distinguish colours; instead, they measure ambient short-wavelength blue light and relay signals directly to the suprachiasmatic nucleus, the brain's master circadian pacemaker.

C
Armed with this neurobiological insight, architects and lighting engineers have begun designing "circadian buildings" that dynamically mirror outdoor solar cycles. In a pioneering Danish stroke-rehabilitation hospital in Glostrup, ceiling luminaires shift automatically throughout the day—delivering crisp, cool-white light during morning physiotherapy sessions before gradually warming into soft, amber tones after dinner. Clinical follow-ups reported that patients housed in circadian-lit wards experienced measurably lower rates of post-stroke depression and significantly improved sleep stability compared with control wards lit by standard fluorescent tubes.

D
Yet tuning electric fixtures alone cannot easily replicate the sheer intensity and spectral richness of genuine daylight. Even a brightly lit open-plan office rarely exceeds five hundred lux at desk height, whereas an overcast winter sky outdoors routinely delivers ten thousand lux. Consequently, leading sustainable architects prioritise passive daylighting strategies: narrower building floor plates, high-reflectance ceilings, sawtooth north-facing skylights and automated exterior louvres that bounce sunlight deep into interior workspaces without causing uncomfortable screen glare or summer overheating.

E
Researchers caution, however, that dynamic lighting systems are not a universal cure-all and can even backfire when poorly calibrated. Shift workers such as overnight nurses or air-traffic controllers require carefully timed light exposure to stay vigilant without permanently scrambling their metabolic rhythms. Similarly, individual chronotypes vary widely across age groups: adolescents naturally experience a biological delay in melatonin onset, meaning that flooding a teenager's bedroom with cool blue desk light at midnight exacerbates sleep deprivation regardless of how well-designed their school building may be.

F
Even as standardisation bodies debate how best to quantify "melanopic lux" in national building codes, the commercial real-estate sector has taken note. Developers increasingly advertise daylight access and tunable LED ceilings alongside thermal efficiency as core wellness amenities. Whether measured in lower hospital recovery times or sharper afternoon focus in university libraries, circadian architecture reminds designers that light is not merely a visual utility—it is a potent biological signal.`,
    },
    questions: [
      {
        question_number: 14,
        question_type: 'mcq',
        prompt: 'Which paragraph describes a specialised retinal cell discovered around 2000 that does not contribute to visual reading?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'B',
        explanation: 'Paragraph B introduces ipRGCs containing melanopsin, which measure blue light rather than helping us read text.',
        points: 1,
      },
      {
        question_number: 15,
        question_type: 'mcq',
        prompt: 'Which paragraph compares the light intensity of a typical office desk against an overcast outdoor sky?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'D',
        explanation: 'Paragraph D contrasts 500 lux in a brightly lit office against 10,000 lux under an overcast winter sky.',
        points: 1,
      },
      {
        question_number: 16,
        question_type: 'mcq',
        prompt: 'Which paragraph reports clinical mental-health and sleep improvements observed in a Danish hospital?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'C',
        explanation: 'Paragraph C details the Glostrup stroke-rehabilitation hospital showing lower post-stroke depression and better sleep stability.',
        points: 1,
      },
      {
        question_number: 17,
        question_type: 'mcq',
        prompt: 'Which paragraph warns that overnight shift workers and teenagers have special circadian considerations?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'E',
        explanation: 'Paragraph E discusses shift workers (nurses, air-traffic controllers) and adolescents’ delayed melatonin onset.',
        points: 1,
      },
      {
        question_number: 18,
        question_type: 'mcq',
        prompt: 'Which paragraph introduces the term "biological twilight" to characterise typical indoor environments?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'A',
        explanation: 'Paragraph A quotes chronobiologists describing static indoor lighting as "biological twilight".',
        points: 1,
      },
      {
        question_number: 19,
        question_type: 'mcq',
        prompt: 'Which paragraph mentions regulatory discussions over measuring light quality in national building codes?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'F',
        explanation: 'Paragraph F mentions standardisation bodies debating how to quantify "melanopic lux" in national building codes.',
        points: 1,
      },
      {
        question_number: 20,
        question_type: 'mcq',
        prompt: 'According to Paragraph A, why is static indoor office lighting problematic for human circadian clocks?',
        options: [
          'A. It is too dim in the morning to anchor clocks and too bright late at night.',
          'B. It flickers too slowly for human cones to detect.',
          'C. It produces excessive ultraviolet sunburn.',
          'D. It prevents workers from reading printed paper.',
        ],
        correct_answer: 'A. It is too dim in the morning to anchor clocks and too bright late at night.',
        explanation: 'Paragraph A explicitly describes indoor environments as too dim in the morning and far too bright late at night.',
        points: 1,
      },
      {
        question_number: 21,
        question_type: 'mcq',
        prompt: 'What role does melanopsin play inside ipRGC cells in Paragraph B?',
        options: [
          'A. It sharpens night-time colour vision.',
          'B. It detects short-wavelength blue light to signal the brain’s master pacemaker.',
          'C. It blocks harmful glare from computer screens.',
          'D. It manufactures vitamin D inside the eye.',
        ],
        correct_answer: 'B. It detects short-wavelength blue light to signal the brain’s master pacemaker.',
        explanation: 'Paragraph B states ipRGCs packed with melanopsin measure short-wavelength blue light and signal the suprachiasmatic nucleus.',
        points: 1,
      },
      {
        question_number: 22,
        question_type: 'mcq',
        prompt: 'How do automated exterior louvres assist passive daylighting in Paragraph D?',
        options: [
          'A. By generating solar electricity for desk lamps',
          'B. By directing sunlight deeper indoors while avoiding glare and overheating',
          'C. By blocking all outdoor light during winter mornings',
          'D. By replacing glass windows with solid brick walls',
        ],
        correct_answer: 'B. By directing sunlight deeper indoors while avoiding glare and overheating',
        explanation: 'Paragraph D states exterior louvres bounce sunlight deep indoors without causing uncomfortable screen glare or summer overheating.',
        points: 1,
      },
      {
        question_number: 23,
        question_type: 'mcq',
        prompt: 'What problem occurs when adolescents use cool blue desk lighting at midnight in Paragraph E?',
        options: [
          'A. It cures their natural melatonin delay permanently.',
          'B. It worsens sleep deprivation even if their school has circadian lighting.',
          'C. It improves their mathematical accuracy the next morning.',
          'D. It disables their retinal rods and cones.',
        ],
        correct_answer: 'B. It worsens sleep deprivation even if their school has circadian lighting.',
        explanation: 'Paragraph E notes cool blue light at midnight exacerbates sleep deprivation regardless of school building design.',
        points: 1,
      },
      {
        question_number: 24,
        question_type: 'fill_blank',
        prompt: 'Bright morning sunlight naturally suppresses the sleep-inducing hormone ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'melatonin',
        explanation: 'Paragraph A states bright morning daylight "suppressed sleep-inducing melatonin".',
        points: 1,
      },
      {
        question_number: 25,
        question_type: 'fill_blank',
        prompt: 'In the Glostrup hospital, overhead lights warm into gentle ______ tones after dinner. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'amber',
        explanation: 'Paragraph C describes luminaires warming into "soft, amber tones after dinner".',
        points: 1,
      },
      {
        question_number: 26,
        question_type: 'fill_blank',
        prompt: 'Circadian architecture treats indoor light not just as a visual utility, but as a powerful biological ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'signal',
        explanation: 'The final sentence of Paragraph F concludes "it is a potent biological signal."',
        points: 1,
      },
    ],
  },
];

const READING_PASSAGE_3_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-academic-reading-practice-1', 2, 'r3-algorithmic-education', 'education'),
  {
    topicId: 'r3-right-to-repair',
    theme: 'society',
    section: {
      title: 'Reading Passage 3: The Economics of Repairability and Planned Obsolescence',
      subtitle: 'Questions 27–40 • Spend about 20 minutes on Questions 27–40',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 27,
          to: 31,
          title: 'Questions 27–31',
          instruction: 'Choose the correct letter, A, B, C or D.',
        },
        {
          from: 32,
          to: 36,
          title: 'Questions 32–36',
          instruction:
            'Do the following statements agree with the views of the writer in Reading Passage 3? Choose YES, NO, or NOT GIVEN.',
        },
        {
          from: 37,
          to: 40,
          title: 'Questions 37–40',
          instruction:
            'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `THE ECONOMICS OF REPAIRABILITY AND PLANNED OBSOLESCENCE

Open the rear casing of a mid-twentieth-century radio or sewing machine and you will frequently find a printed circuit diagram glued neatly inside the lid—an explicit invitation from the manufacturer to diagnose faults and replace worn components. By contrast, attempting to open a contemporary smartphone, wireless earbud or kitchen blender often requires heat guns, proprietary screwdrivers and considerable luck to avoid cracking glued glass assemblies. Critics argue that this shift reflects deliberate "planned obsolescence", whereas industry engineers counter that sealed, miniaturised designs are simply what consumers demand for water resistance, sleek profiles and lower retail prices.

The reality lies in an intricate web of economic incentives rather than a single villainous conspiracy. In capital-intensive electronics manufacturing, gluing batteries and soldering memory chips directly onto mainboards shaves millimetres from device thickness and cuts assembly-line labour costs. Yet once a single ten-dollar battery degrades after three years, the consumer confronts an inflated authorised repair quote that nudges them toward buying an entirely new model. Even more contentious is "parts pairing"—a software lock in which replacement screens or sensors refuse to function unless cryptographically authenticated by the original manufacturer's servers, effectively sidelining independent local repair technicians.

The environmental consequences of this linear "take-make-discard" model are staggering. Global electronic waste now exceeds sixty million tonnes annually, less than a quarter of which is formally documented as recycled. Mining rare earth elements, cobalt and lithium for ever-faster replacement cycles imposes severe water stress and habitat loss in producing regions. Lifecycle studies consistently show that for energy-efficient devices like laptops and smartphones, roughly seventy to eighty percent of total carbon emissions occur during raw-material extraction and factory fabrication—meaning extending a handset's usable life by even two years delivers far greater climate benefit than buying a marginally more power-efficient replacement.

In response, lawmakers across the European Union, France and several US states have enacted "Right to Repair" legislation. France's mandatory Repairability Index—a colour-coded score out of ten displayed beside price tags on laptops, washing machines and smartphones—grades products on documentation availability, ease of disassembly and spare-part pricing. Early retail data indicate that shoppers genuinely favour higher-scoring models when options are comparable in price, prompting several major brands to reintroduce removable screws and publish free service manuals without waiting for punitive fines.

Manufacturers raise legitimate counterarguments regarding safety and intellectual property. Unqualified repairs on high-density lithium-ion batteries can pose genuine thermal fire hazards, and opening complex medical or automotive control units to unauthorised firmware modifications carries serious liability risks. Nevertheless, consumer advocates observe that safety concerns are too often deployed selectively as a rhetorical shield to protect lucrative aftermarket monopolies, since certified independent technicians already repair far more hazardous machinery—such as commercial aircraft engines and residential gas boilers—under transparent licensing standards.

Ultimately, restoring a thriving repair economy requires shifting business models from volume-driven hardware sales toward long-term product stewardship. Modular pioneers demonstrate that smartphones and laptops with user-swappable ports, keyboards and batteries can remain competitive without looking clunky. If public procurement policies, warranties and repairability labels reward durability over novelty, the repair shop on the high street may soon shift from an endangered relic back into an essential pillar of a circular economy.`,
    },
    questions: [
      {
        question_number: 27,
        question_type: 'mcq',
        prompt: 'Why did many mid-twentieth-century appliances include a printed circuit diagram inside the casing?',
        options: [
          'A. To advertise newer models produced by the same factory',
          'B. To help owners or technicians identify faults and replace worn parts',
          'C. Because national laws banned sealed metal casings',
          'D. To prove the appliance was water-resistant',
        ],
        correct_answer: 'B. To help owners or technicians identify faults and replace worn parts',
        explanation: 'Paragraph 1 calls it "an explicit invitation from the manufacturer to diagnose faults and replace worn components."',
        points: 1,
      },
      {
        question_number: 28,
        question_type: 'mcq',
        prompt: 'How does "parts pairing" affect independent repair shops in Paragraph 2?',
        options: [
          'A. It lowers the wholesale cost of genuine replacement screens.',
          'B. It blocks replacement components from working unless authenticated by manufacturer servers.',
          'C. It automatically trains local technicians in micro-soldering.',
          'D. It doubles the lifespan of glued smartphone batteries.',
        ],
        correct_answer: 'B. It blocks replacement components from working unless authenticated by manufacturer servers.',
        explanation: 'Paragraph 2 defines parts pairing as a software lock sidelining independent technicians unless authenticated by original servers.',
        points: 1,
      },
      {
        question_number: 29,
        question_type: 'mcq',
        prompt: 'What do lifecycle studies in Paragraph 3 show about the carbon footprint of laptops and smartphones?',
        options: [
          'A. Almost all emissions come from charging devices at home.',
          'B. Seventy to eighty percent of emissions occur during mining and manufacturing.',
          'C. Buying a slightly more efficient new model always reduces total emissions.',
          'D. Recycling recovers ninety percent of global electronic waste.',
        ],
        correct_answer: 'B. Seventy to eighty percent of emissions occur during mining and manufacturing.',
        explanation: 'Paragraph 3 states 70–80% of total carbon emissions occur during raw-material extraction and factory fabrication.',
        points: 1,
      },
      {
        question_number: 30,
        question_type: 'mcq',
        prompt: 'What effect has France’s mandatory Repairability Index had on manufacturers according to Paragraph 4?',
        options: [
          'A. Several brands withdrew all electronics from the French market.',
          'B. Several major brands began using removable screws and publishing free service manuals.',
          'C. Consumers ignored the score and bought only the cheapest models.',
          'D. Retail prices of washing machines doubled overnight.',
        ],
        correct_answer: 'B. Several major brands began using removable screws and publishing free service manuals.',
        explanation: 'Paragraph 4 reports shopper demand prompted major brands to reintroduce removable screws and publish free manuals.',
        points: 1,
      },
      {
        question_number: 31,
        question_type: 'mcq',
        prompt: 'Why do consumer advocates mention aircraft engines and residential gas boilers in Paragraph 5?',
        options: [
          'A. To argue that smartphone batteries are more dangerous than jet engines',
          'B. To show that licensed independent technicians safely maintain far riskier equipment',
          'C. To demand that appliance shops stop servicing lithium-ion batteries',
          'D. To prove intellectual property laws do not apply to aviation',
        ],
        correct_answer: 'B. To show that licensed independent technicians safely maintain far riskier equipment',
        explanation: 'Paragraph 5 uses certified independent repair of aircraft engines and gas boilers to counter blanket safety objections.',
        points: 1,
      },
      {
        question_number: 32,
        question_type: 'mcq',
        prompt: 'The writer believes sealed, hard-to-repair electronics are purely the result of an evil corporate conspiracy.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation: 'Paragraph 2 explicitly states "The reality lies in an intricate web of economic incentives rather than a single villainous conspiracy."',
        points: 1,
      },
      {
        question_number: 33,
        question_type: 'mcq',
        prompt: 'Keeping an existing smartphone in use for two extra years is generally better for the climate than replacing it with a slightly more energy-efficient one.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation: 'Paragraph 3 states extending a handset’s life by even two years delivers far greater climate benefit than buying a marginally more efficient replacement.',
        points: 1,
      },
      {
        question_number: 34,
        question_type: 'mcq',
        prompt: 'Most European consumers are willing to pay at least thirty percent more for a modular laptop.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation: 'Paragraph 4 notes shoppers favour higher-scoring models "when options are comparable in price", with no mention of paying 30% more.',
        points: 1,
      },
      {
        question_number: 35,
        question_type: 'mcq',
        prompt: 'The writer accepts that careless repairs on lithium-ion batteries can present genuine fire risks.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation: 'Paragraph 5 acknowledges "Manufacturers raise legitimate counterarguments... Unqualified repairs on high-density lithium-ion batteries can pose genuine thermal fire hazards."',
        points: 1,
      },
      {
        question_number: 36,
        question_type: 'mcq',
        prompt: 'Modular smartphones and laptops are inevitably too bulky and outdated to compete in today’s market.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation: 'Paragraph 6 contradicts this: "Modular pioneers demonstrate that smartphones and laptops with user-swappable ports, keyboards and batteries can remain competitive without looking clunky."',
        points: 1,
      },
      {
        question_number: 37,
        question_type: 'fill_blank',
        prompt: 'Less than a quarter of the sixty million tonnes of global electronic waste produced each year is formally recorded as ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'recycled',
        explanation: 'Paragraph 3 states "less than a quarter of which is formally documented as recycled."',
        points: 1,
      },
      {
        question_number: 38,
        question_type: 'fill_blank',
        prompt: 'France’s colour-coded index scores products on manuals, spare-part costs and ease of ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'disassembly',
        explanation: 'Paragraph 4 lists "documentation availability, ease of disassembly and spare-part pricing".',
        points: 1,
      },
      {
        question_number: 39,
        question_type: 'fill_blank',
        prompt: 'Advocates contend that safety arguments are sometimes used to defend profitable aftermarket ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'monopolies',
        explanation: 'Paragraph 5 says safety concerns are used "as a rhetorical shield to protect lucrative aftermarket monopolies".',
        points: 1,
      },
      {
        question_number: 40,
        question_type: 'fill_blank',
        prompt: 'Rewarding durability over novelty could make local repair shops a cornerstone of a ______ economy. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'circular',
        explanation: 'The final sentence concludes "an essential pillar of a circular economy."',
        points: 1,
      },
    ],
  },
  {
    topicId: 'r3-untranslatable-concepts',
    theme: 'education',
    section: {
      title: 'Reading Passage 3: Translating Untranslatable Concepts Across Cultures',
      subtitle: 'Questions 27–40 • Spend about 20 minutes on Questions 27–40',
      recommended_minutes: 20,
      source_reference:
        'British Council Academic Format • AI-Assembled Unique Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 27,
          to: 31,
          title: 'Questions 27–31',
          instruction: 'Choose the correct letter, A, B, C or D.',
        },
        {
          from: 32,
          to: 36,
          title: 'Questions 32–36',
          instruction:
            'Do the following statements agree with the views of the writer in Reading Passage 3? Choose YES, NO, or NOT GIVEN.',
        },
        {
          from: 37,
          to: 40,
          title: 'Questions 37–40',
          instruction:
            'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
        },
      ],
      passage: `TRANSLATING UNTRANSLATABLE CONCEPTS ACROSS CULTURES

Popular articles about language frequently celebrate "untranslatable" words—single terms from one culture that apparently capture an emotion or social nuance missing from English. Readers marvel at Portuguese saudade (a bittersweet longing for someone or something absent), Japanese komorebi (sunlight filtering through tree leaves), or Urdu nazakat (a blend of delicate grace and refined sensitivity). While such lists delight curious travellers, professional linguists and literary translators view the label "untranslatable" with healthy scepticism. After all, the very fact that an English paragraph can explain what komorebi means demonstrates that the concept is not locked inside an impenetrable wall; it merely lacks a single-word lexical shortcut in another tongue.

The misconception stems from confusing translation with one-to-one dictionary substitution. Novice learners often assume that fluent translation means swapping each word in a source sentence for an exact counterpart in the target language. Yet languages carve human experience along different boundaries: where English uses one noun, "rice", Indonesian distinguishes between padi (growing in the field), beras (uncooked husked grain) and nasi (cooked rice on the plate). None of those distinctions is incomprehensible to an English speaker; English simply relies on adjectives rather than separate root nouns when precision is required.

Far thornier challenges arise not from exotic nouns, but from pragmatic register, humour and cultural allusion. Translating a nineteenth-century Russian novel or a Punjabi folk proverb requires deciding how far to pull the text toward the reader versus asking the reader to step toward the foreign culture—a dilemma translation theorist Lawrence Venuti termed "domestication" versus "foreignisation". Domesticating a text produces smooth, idiomatic prose that feels effortlessly native, yet risks erasing the historical texture and rhythmic strangeness of the original. Foreignising preserves cultural specificity, sometimes retaining loanwords or unfamiliar syntax, though taken to extremes it can alienate general readers.

Advances in neural machine translation have dramatically improved everyday comprehension across hundreds of language pairs, allowing international students and researchers to scan foreign journal abstracts in seconds. Trained on billions of parallel sentences, statistical models excel at technical specifications, weather bulletins and formulaic business correspondence. Nevertheless, machine engines still stumble whenever meaning hinges on irony, unspoken social hierarchy or deliberate ambiguity—precisely the layers where literary and diplomatic translation succeeds or fails. A model predicting the statistically most probable phrasing naturally irons out an author's inventive metaphors into flat clichés.

Equally significant is the ethical responsibility embedded in human translation. In medical clinics, asylum interviews and international courts, choosing between two near-synonyms can alter a patient's diagnosis or a witness's credibility. Experienced interpreters therefore function not as invisible mechanical conduits, but as active cultural mediators who clarify idioms, tonal intent and legal conventions without distorting the speaker's voice.

Rather than mourning what is "lost in translation", scholars increasingly emphasise what is gained. When languages borrow concepts from one another—as English absorbed kindergarten, tsunami and algebra—they expand the expressive toolkit available to everyone. Translation is best understood not as an imperfect photocopy of an original, but as a creative bridge that reveals how differently, yet intelligibly, human communities make sense of a shared world.`,
    },
    questions: [
      {
        question_number: 27,
        question_type: 'mcq',
        prompt: 'Why are professional linguists sceptical of calling words like "komorebi" truly untranslatable?',
        options: [
          'A. Because few Japanese speakers still use the term today',
          'B. Because the idea can still be clearly explained in English using a short phrase',
          'C. Because English already possesses an identical single-word synonym',
          'D. Because popular language lists invent fictional definitions',
        ],
        correct_answer: 'B. Because the idea can still be clearly explained in English using a short phrase',
        explanation: 'Paragraph 1 notes that explaining komorebi in English shows it merely lacks a single-word lexical shortcut, not comprehensibility.',
        points: 1,
      },
      {
        question_number: 28,
        question_type: 'mcq',
        prompt: 'What does the Indonesian example of "padi", "beras" and "nasi" illustrate in Paragraph 2?',
        options: [
          'A. English speakers cannot understand agricultural concepts.',
          'B. Different languages divide everyday concepts differently, using either separate nouns or adjectives.',
          'C. Indonesian dictionaries contain fewer adjectives than English.',
          'D. Food vocabulary should never be translated in literature.',
        ],
        correct_answer: 'B. Different languages divide everyday concepts differently, using either separate nouns or adjectives.',
        explanation: 'Paragraph 2 shows languages carve experience along different boundaries; English uses adjectives where Indonesian uses separate root nouns.',
        points: 1,
      },
      {
        question_number: 29,
        question_type: 'mcq',
        prompt: 'What is the main risk of Lawrence Venuti’s "domestication" strategy in Paragraph 3?',
        options: [
          'A. It makes the translated prose too stiff and unreadable.',
          'B. It may smooth away the original text’s cultural texture and rhythmic distinctiveness.',
          'C. It forces readers to look up dozens of foreign loanwords.',
          'D. It doubles the printing cost of classic novels.',
        ],
        correct_answer: 'B. It may smooth away the original text’s cultural texture and rhythmic distinctiveness.',
        explanation: 'Paragraph 3 states domesticating produces smooth prose "yet risks erasing the historical texture and rhythmic strangeness of the original."',
        points: 1,
      },
      {
        question_number: 30,
        question_type: 'mcq',
        prompt: 'Why do neural machine translation systems often flatten inventive literary metaphors in Paragraph 4?',
        options: [
          'A. They lack access to printed poetry collections.',
          'B. They predict statistically probable phrasing, turning creative expressions into ordinary clichés.',
          'C. They can only process fewer than twenty words at a time.',
          'D. They deliberately censor ironic statements.',
        ],
        correct_answer: 'B. They predict statistically probable phrasing, turning creative expressions into ordinary clichés.',
        explanation: 'Paragraph 4 explains a model predicting statistically probable phrasing "naturally irons out an author’s inventive metaphors into flat clichés."',
        points: 1,
      },
      {
        question_number: 31,
        question_type: 'mcq',
        prompt: 'How does the writer characterise experienced interpreters in hospitals and courts in Paragraph 5?',
        options: [
          'A. As passive word-for-word mechanical channels',
          'B. As active cultural mediators clarifying intent and conventions responsibly',
          'C. As legal advisors who rewrite witness testimony',
          'D. As specialists who should soon be replaced by statistical software',
        ],
        correct_answer: 'B. As active cultural mediators clarifying intent and conventions responsibly',
        explanation: 'Paragraph 5 describes interpreters "not as invisible mechanical conduits, but as active cultural mediators".',
        points: 1,
      },
      {
        question_number: 32,
        question_type: 'mcq',
        prompt: 'Beginner language learners mistakenly equate good translation with direct word-for-word replacement.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation: 'Paragraph 2 states novice learners often assume fluent translation means swapping each word for an exact counterpart.',
        points: 1,
      },
      {
        question_number: 33,
        question_type: 'mcq',
        prompt: 'Extreme foreignisation always makes a translated novel more appealing to general readers.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation: 'Paragraph 3 warns that foreignising, "taken to extremes it can alienate general readers."',
        points: 1,
      },
      {
        question_number: 34,
        question_type: 'mcq',
        prompt: 'Most university professors forbid students from using machine translation to scan foreign abstracts.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation: 'Paragraph 4 mentions students scanning foreign abstracts with machine translation, but says nothing about professors forbidding it.',
        points: 1,
      },
      {
        question_number: 35,
        question_type: 'mcq',
        prompt: 'Neural translation tools perform reliably on structured technical manuals and weather forecasts.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation: 'Paragraph 4 confirms statistical models "excel at technical specifications, weather bulletins and formulaic business correspondence."',
        points: 1,
      },
      {
        question_number: 36,
        question_type: 'mcq',
        prompt: 'Borrowing words from other languages weakens the richness and clarity of English.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation: 'Paragraph 6 argues the opposite: borrowing concepts like kindergarten, tsunami and algebra expands "the expressive toolkit available to everyone."',
        points: 1,
      },
      {
        question_number: 37,
        question_type: 'fill_blank',
        prompt: 'In Urdu, the word ______ conveys a combination of delicate grace and refined sensitivity. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'nazakat',
        explanation: 'Paragraph 1 defines Urdu nazakat as "a blend of delicate grace and refined sensitivity".',
        points: 1,
      },
      {
        question_number: 38,
        question_type: 'fill_blank',
        prompt: 'Harder translation dilemmas often involve humour, cultural references and pragmatic ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'register',
        explanation: 'Paragraph 3 cites "pragmatic register, humour and cultural allusion".',
        points: 1,
      },
      {
        question_number: 39,
        question_type: 'fill_blank',
        prompt: 'In international courts, selecting the wrong near-synonym can affect a witness’s ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'credibility',
        explanation: 'Paragraph 5 notes word choice "can alter a patient’s diagnosis or a witness’s credibility".',
        points: 1,
      },
      {
        question_number: 40,
        question_type: 'fill_blank',
        prompt: 'The writer views translation less as an imperfect photocopy and more as a creative ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'bridge',
        explanation: 'The final sentence defines translation "as a creative bridge".',
        points: 1,
      },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
 * LISTENING MODULE POOLS (British Council 4-Part / 40-Q Format)
 * Part 1: Procedurally generated unique everyday social dialogues (Q1–10)
 * Part 2: Public monologues (Q11–20: MCQ A–C + Matching A–F)
 * Part 3: Academic discussions (Q21–30: MCQ A–C + Matching A–E)
 * Part 4: University lectures (Q31–40: ONE WORD ONLY Note Completion)
 * ═══════════════════════════════════════════════════════════════════════════ */

function buildProceduralListeningPart1(seed: number): ModuleBlueprint {
  const variants = [
    {
      topicId: `l1-sports-club-${seed}`,
      title: 'Part 1: Westgate University Sports Complex Registration',
      formHeader: 'WESTGATE UNIVERSITY — SPORTS COMPLEX MEMBERSHIP FORM',
      staff: 'Rachel',
      student: 'Zainab',
      surnames: [
        { name: 'Siddiqui', spelled: 'S-I-D-D-I-Q-U-I' },
        { name: 'Mansoor', spelled: 'M-A-N-S-O-O-R' },
        { name: 'Farooq', spelled: 'F-A-R-O-O-Q' },
        { name: 'Hashmi', spelled: 'H-A-S-H-M-I' },
      ],
      courses: ['Architecture', 'Biochemistry', 'Economics', 'Psychology'],
      wrongDay: ['4th', '7th', '10th', '15th'],
      rightDay: [
        { num: '6', word: '6|6th|six', text: '6th of October' },
        { num: '9', word: '9|9th|nine', text: '9th of October' },
        { num: '12', word: '12|12th|twelve', text: '12th of October' },
        { num: '18', word: '18|18th|eighteen', text: '18th of October' },
      ],
      months: [
        { num: '6', word: '6|six' },
        { num: '9', word: '9|nine' },
        { num: '12', word: '12|twelve' },
        { num: '8', word: '8|eight' },
      ],
      activity: ['badminton', 'swimming', 'rowing', 'tennis'],
      medical: ['asthma', 'knees', 'allergies', 'back'],
      fee: [
        { num: '32', text: 'thirty-two pounds' },
        { num: '28', text: 'twenty-eight pounds' },
        { num: '36', text: 'thirty-six pounds' },
        { num: '24', text: 'twenty-four pounds' },
      ],
      lockerDeposit: [
        { num: '15', text: 'fifteen pounds' },
        { num: '10', text: 'ten pounds' },
        { num: '20', text: 'twenty pounds' },
        { num: '12', text: 'twelve pounds' },
      ],
      inductionHour: [
        { ans: '10:30|10.30', text: 'ten thirty' },
        { ans: '11:15|11.15', text: 'eleven fifteen' },
        { ans: '14:30|2:30|2.30', text: 'two thirty' },
        { ans: '15:45|3:45|3.45', text: 'three forty-five' },
      ],
      referral: ['poster', 'website', 'newsletter', 'friend'],
    },
    {
      topicId: `l1-language-centre-${seed}`,
      title: 'Part 1: Clifton Community Language Centre Enrolment',
      formHeader: 'CLIFTON LANGUAGE CENTRE — EVENING COURSE ENROLMENT',
      staff: 'David',
      student: 'Hamza',
      surnames: [
        { name: 'Chaudhry', spelled: 'C-H-A-U-D-H-R-Y' },
        { name: 'Rizvi', spelled: 'R-I-Z-V-I' },
        { name: 'Khattak', spelled: 'K-H-A-T-T-A-K' },
        { name: 'Ghafoor', spelled: 'G-H-A-F-O-O-R' },
      ],
      courses: ['German', 'French', 'Spanish', 'Japanese'],
      wrongDay: ['3rd', '8th', '11th', '16th'],
      rightDay: [
        { num: '5', word: '5|5th|five', text: '5th of November' },
        { num: '10', word: '10|10th|ten', text: '10th of November' },
        { num: '14', word: '14|14th|fourteen', text: '14th of November' },
        { num: '19', word: '19|19th|nineteen', text: '19th of November' },
      ],
      months: [
        { num: '10', word: '10|ten' },
        { num: '12', word: '12|twelve' },
        { num: '8', word: '8|eight' },
        { num: '14', word: '14|fourteen' },
      ],
      activity: ['conversation', 'pronunciation', 'grammar', 'writing'],
      medical: ['headphones', 'workbooks', 'flashcards', 'subtitles'],
      fee: [
        { num: '140', text: 'one hundred and forty pounds' },
        { num: '125', text: 'one hundred and twenty-five pounds' },
        { num: '165', text: 'one hundred and sixty-five pounds' },
        { num: '115', text: 'one hundred and fifteen pounds' },
      ],
      lockerDeposit: [
        { num: '25', text: 'twenty-five pounds' },
        { num: '18', text: 'eighteen pounds' },
        { num: '30', text: 'thirty pounds' },
        { num: '22', text: 'twenty-two pounds' },
      ],
      inductionHour: [
        { ans: '18:30|6:30|6.30', text: 'six thirty' },
        { ans: '19:00|7:00|7', text: 'seven o’clock' },
        { ans: '17:45|5:45|5.45', text: 'five forty-five' },
        { ans: '18:15|6:15|6.15', text: 'six fifteen' },
      ],
      referral: ['library', 'leaflet', 'podcast', 'colleague'],
    },
  ];

  const v = variants[seed % variants.length];
  const i1 = seed % 4;
  const i2 = (seed + 1) % 4;
  const i3 = (seed + 2) % 4;
  const i4 = (seed + 3) % 4;

  const surname = v.surnames[i1];
  const subject = v.courses[i2];
  const wrongD = v.wrongDay[i3];
  const rightD = v.rightDay[i3];
  const dur = v.months[i4];
  const act = v.activity[i2];
  const extra = v.medical[i1];
  const fee = v.fee[i3];
  const dep = v.lockerDeposit[i4];
  const timeSlot = v.inductionHour[i2];
  const ref = v.referral[i1];

  const isSports = seed % 2 === 0;

  const audio_script = isSports
    ? `RECEPTIONIST: Good morning, Westgate University Sports Complex, ${v.staff} speaking. How can I help?
STUDENT: Hi, I'm a new international student and I'd like to register for a student gym and courts membership.
RECEPTIONIST: Of course! Let me take down your details. Could I have your surname first?
STUDENT: Sure, it's ${surname.name}—spelled ${surname.spelled}. My first name is ${v.student}.
RECEPTIONIST: Thank you, ${v.student} ${surname.name}. And which faculty or subject are you studying?
STUDENT: I'm in the Department of ${subject}.
RECEPTIONIST: Lovely. When would you like your membership to start?
STUDENT: I initially thought the ${wrongD} of October, but I have orientation labs that week, so let's begin on the ${rightD.text} instead.
RECEPTIONIST: Right, starting ${rightD.text}. And how many months would you like to sign up for? The minimum student contract is three months.
STUDENT: Let's do ${dur.num} months so it covers my whole academic period.
RECEPTIONIST: Great—${dur.num} months. Which main sport are you most keen to use here?
STUDENT: Definitely ${act}—I played on my college team back home.
RECEPTIONIST: Brilliant, we have three sessions a week for ${act}. Do you have any medical notes or areas we should tell the fitness instructor about?
STUDENT: Just mild ${extra}, nothing serious, so warm-ups are helpful.
RECEPTIONIST: Noted—${extra}. Now, fees: the all-hours student pass is forty-eight pounds a month, whereas the daytime student pass is ${fee.text} per month.
STUDENT: The daytime pass at ${fee.text} suits my timetable much better.
RECEPTIONIST: Perfect. There is also a one-off refundable locker key deposit of ${dep.text}, payable at your induction. Speaking of which, your mandatory equipment induction is at ${timeSlot.text} next Tuesday.
STUDENT: ${timeSlot.text} Tuesday works great for me.
RECEPTIONIST: Last quick question for our survey—how did you hear about the sports complex?
STUDENT: I saw a ${ref} in the student union hallway.
RECEPTIONIST: Wonderful—thank you, ${v.student}! See you on Tuesday.`
    : `COORDINATOR: Hello, Clifton Community Language Centre, ${v.staff} speaking. How can I help you today?
STUDENT: Good afternoon, I'd like to enrol in an evening foreign language class for beginners.
COORDINATOR: Happy to help! Could I start with your surname, please?
STUDENT: Yes, it's ${surname.name}—that's spelled ${surname.spelled}. First name ${v.student}.
COORDINATOR: Got it, ${v.student} ${surname.name}. Which language class are you interested in joining?
STUDENT: I'd like to study ${subject} because I'm applying for postgraduate programmes in Europe and Asia.
COORDINATOR: Excellent choice—${subject}. When are you planning to start?
STUDENT: I first noted the ${wrongD} of November, wait—I have a seminar that evening, so please put me down for the ${rightD.text} intake.
COORDINATOR: Okay, ${rightD.text}. And how many weeks is your preferred course block?
STUDENT: The ${dur.num}-week programme looks ideal before university exams begin.
COORDINATOR: ${dur.num} weeks, great. Which skill do you most want to strengthen during the course?
STUDENT: Mainly ${act}, because I can read basics already.
COORDINATOR: Noted—focus on ${act}. We also ask students which study aid they prefer to borrow from our media desk.
STUDENT: Definitely ${extra}, they really help me revise at home.
COORDINATOR: Great, we'll reserve ${extra} for you. Tuition for full-time professionals is two hundred pounds, while the full-time student rate is ${fee.text} for the full term.
STUDENT: I have my student card, so ${fee.text} is fantastic.
COORDINATOR: There is also a textbook and materials fee of ${dep.text}, payable on the first evening. Classes run every Wednesday starting at ${timeSlot.text}.
STUDENT: ${timeSlot.text} on Wednesdays fits my schedule perfectly.
COORDINATOR: Finally, how did you hear about our language centre?
STUDENT: Actually through a ${ref} recommended to me last week.
COORDINATOR: Brilliant—I'll email your enrolment confirmation right away!`;

  const questions: Array<Omit<MockTestQuestion, 'id' | 'test_id' | 'section_index'>> = isSports
    ? [
        { question_number: 1, question_type: 'fill_blank', prompt: 'Student Surname: ______ (ONE WORD ONLY)', options: [], correct_answer: surname.name, explanation: `Spelled aloud as ${surname.spelled}.`, points: 1 },
        { question_number: 2, question_type: 'fill_blank', prompt: 'Academic Department: ______ (ONE WORD ONLY)', options: [], correct_answer: subject, explanation: `The student studies in the Department of ${subject}.`, points: 1 },
        { question_number: 3, question_type: 'fill_blank', prompt: 'Confirmed Membership Start Date: ______ October (A NUMBER)', options: [], correct_answer: rightD.word, explanation: `Self-correction: moved from ${wrongD} to ${rightD.text}.`, points: 1 },
        { question_number: 4, question_type: 'fill_blank', prompt: 'Chosen Contract Length: ______ months (A NUMBER OR WORD)', options: [], correct_answer: dur.word, explanation: `The student selects ${dur.num} months (3 months is the minimum distractor).`, points: 1 },
        { question_number: 5, question_type: 'fill_blank', prompt: 'Primary Sport of Interest: ______ (ONE WORD ONLY)', options: [], correct_answer: act, explanation: `The student says she is keen to play ${act}.`, points: 1 },
        { question_number: 6, question_type: 'fill_blank', prompt: 'Fitness Instructor Note: Mild ______ (ONE WORD ONLY)', options: [], correct_answer: extra, explanation: `The student mentions mild ${extra}.`, points: 1 },
        { question_number: 7, question_type: 'fill_blank', prompt: 'Selected Monthly Pass Fee: £______ (A NUMBER)', options: [], correct_answer: fee.num, explanation: `She chooses the daytime student pass at £${fee.num} (not £48).`, points: 1 },
        { question_number: 8, question_type: 'fill_blank', prompt: 'Refundable Locker Key Deposit: £______ (A NUMBER)', options: [], correct_answer: dep.num, explanation: `The one-off locker deposit is £${dep.num}.`, points: 1 },
        { question_number: 9, question_type: 'fill_blank', prompt: 'Tuesday Equipment Induction Time: ______ (TIME, e.g. 10:30)', options: [], correct_answer: timeSlot.ans, explanation: `The induction is scheduled for ${timeSlot.text} next Tuesday.`, points: 1 },
        { question_number: 10, question_type: 'fill_blank', prompt: 'Heard About Complex Via: A ______ in the student union (ONE WORD ONLY)', options: [], correct_answer: ref, explanation: `The student saw a ${ref} in the student union hallway.`, points: 1 },
      ]
    : [
        { question_number: 1, question_type: 'fill_blank', prompt: 'Student Surname: ______ (ONE WORD ONLY)', options: [], correct_answer: surname.name, explanation: `Spelled aloud as ${surname.spelled}.`, points: 1 },
        { question_number: 2, question_type: 'fill_blank', prompt: 'Chosen Language Course: ______ (ONE WORD ONLY)', options: [], correct_answer: subject, explanation: `The student enrols in ${subject}.`, points: 1 },
        { question_number: 3, question_type: 'fill_blank', prompt: 'Confirmed Course Start Date: ______ November (A NUMBER)', options: [], correct_answer: rightD.word, explanation: `Self-correction: changed from ${wrongD} to ${rightD.text}.`, points: 1 },
        { question_number: 4, question_type: 'fill_blank', prompt: 'Course Duration: ______ weeks (A NUMBER OR WORD)', options: [], correct_answer: dur.word, explanation: `The student selects the ${dur.num}-week programme.`, points: 1 },
        { question_number: 5, question_type: 'fill_blank', prompt: 'Main Skill Focus: ______ (ONE WORD ONLY)', options: [], correct_answer: act, explanation: `The student wants to focus mainly on ${act}.`, points: 1 },
        { question_number: 6, question_type: 'fill_blank', prompt: 'Preferred Borrowed Study Aid: ______ (ONE WORD ONLY)', options: [], correct_answer: extra, explanation: `The media desk will reserve ${extra}.`, points: 1 },
        { question_number: 7, question_type: 'fill_blank', prompt: 'Full-Time Student Course Fee: £______ (A NUMBER)', options: [], correct_answer: fee.num, explanation: `The discounted student rate is £${fee.num} (not £200).`, points: 1 },
        { question_number: 8, question_type: 'fill_blank', prompt: 'Textbook & Materials Fee: £______ (A NUMBER)', options: [], correct_answer: dep.num, explanation: `Materials fee payable on the first evening is £${dep.num}.`, points: 1 },
        { question_number: 9, question_type: 'fill_blank', prompt: 'Wednesday Evening Class Start Time: ______ (TIME, e.g. 6:30)', options: [], correct_answer: timeSlot.ans, explanation: `Classes begin every Wednesday at ${timeSlot.text}.`, points: 1 },
        { question_number: 10, question_type: 'fill_blank', prompt: 'How Student Heard About Centre: Through a ______ (ONE WORD ONLY)', options: [], correct_answer: ref, explanation: `The student heard about it through a ${ref}.`, points: 1 },
      ];

  return {
    topicId: v.topicId,
    theme: 'society',
    section: {
      title: v.title,
      subtitle: 'Questions 1–10 • Everyday Social Conversation (Two Speakers)',
      recommended_minutes: 7,
      source_reference:
        'British Council Listening Format • Unique Generated Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 1,
          to: 10,
          title: 'Questions 1–10',
          instruction: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
        },
      ],
      audio_script,
      passage: `${v.formHeader}\nPlay the Part 1 audio above and complete Questions 1–10 carefully. Watch for speaker self-corrections and exact numbers.`,
    },
    questions,
  };
}

const LISTENING_PART_2_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-listening-comprehension-practice-1', 1, 'l2-riverside-centre', 'society'),
  {
    topicId: 'l2-botanical-conservatory',
    theme: 'science',
    section: {
      title: 'Part 2: Greenhaven Botanical Conservatory & Eco-Park Orientation',
      subtitle: 'Questions 11–20 • Everyday Public Monologue',
      recommended_minutes: 8,
      source_reference:
        'British Council Listening Format • Unique Generated Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 11,
          to: 15,
          title: 'Questions 11–15',
          instruction: 'Choose the correct letter, A, B or C.',
        },
        {
          from: 16,
          to: 20,
          title: 'Questions 16–20',
          instruction:
            'What current update or visitor note applies to each area of Greenhaven Eco-Park? Choose FIVE answers from the box and select A–F next to Questions 16–20.\n\nBox of Updates:\nA. Guided audio headsets are available free at the entrance\nB. Closed until next month for glasshouse glazing\nC. Newly opened evening lantern trail on Fridays\nD. No photography tripods permitted inside\nE. Accessible by electric shuttle minibus every 15 minutes\nF. Hosts a weekend seed-exchange desk',
        },
      ],
      audio_script: `HOST: Good morning, everyone, and welcome to Greenhaven Botanical Conservatory! Before you explore our forty-hectare grounds, let me share a few historical notes and practical visitor updates.

The conservatory started in 1922 not as a tourist attraction, but as an experimental seed-testing station set up by local agricultural botanists. During the 1970s, severe storm damage nearly forced the glass domes to close permanently, until a regional university partnership funded full restoration and opened the park to the public.

This spring, we completed a major sustainability upgrade. Rather than expanding the gift shop as originally proposed, trustees voted to build an underground rainwater cistern beneath the main lawn that now supplies eighty-five percent of all glasshouse irrigation.

For visitors planning to return throughout the year, our Annual Friends Card is the best value: unlike standard day tickets, it includes unlimited admission plus ten percent off workshops and free admission for one accompanying guest on weekdays.

One quick reminder about our picnic policy: you are very welcome to bring reusable flasks and lunchboxes onto the South Meadow, though single-use plastic bottles are no longer sold anywhere on site—you'll find chilled water refill stations beside every main path.

Now let's review five key park zones so you can plan your route. First, the Tropical Cloud Forest Dome is narrow and humid, so please note that photography tripods are not permitted inside to keep walkways clear. Second, our Historic Orchid Pavilion is temporarily closed until next month while specialists replace weathered roof glass. Third, the Alpine Rock Terrace sits at the top of the ridge, so visitors who prefer not to climb the steep path can hop on our electric shuttle minibus departing every fifteen minutes. Fourth, the Heritage Seed Library beside the courtyard now hosts a popular weekend seed-exchange desk where home gardeners can swap heirloom varieties. Finally, the Lakeside Bamboo Walk has just launched a brand-new evening lantern trail every Friday night until nine o'clock.`,
      passage:
        'GREENHAVEN BOTANICAL CONSERVATORY — VISITOR ORIENTATION\nUse the British English audio player above to listen to Part 2 and answer Questions 11–20.',
    },
    questions: [
      { question_number: 11, question_type: 'mcq', prompt: 'What was Greenhaven Conservatory originally established for in 1922?', options: ['A. A royal winter palace', 'B. An experimental seed-testing station', 'C. A public sculpture park'], correct_answer: 'B. An experimental seed-testing station', explanation: 'It began in 1922 as an experimental seed-testing station set up by agricultural botanists.', points: 1 },
      { question_number: 12, question_type: 'mcq', prompt: 'Who funded the conservatory’s restoration after the 1970s storm damage?', options: ['A. A regional university partnership', 'B. An international airline', 'C. Private hotel developers'], correct_answer: 'A. A regional university partnership', explanation: 'A regional university partnership funded full restoration and opened it to the public.', points: 1 },
      { question_number: 13, question_type: 'mcq', prompt: 'What did trustees prioritise in this spring’s major upgrade?', options: ['A. Doubling the size of the gift shop', 'B. Building an underground rainwater cistern for irrigation', 'C. Constructing a multi-storey restaurant'], correct_answer: 'B. Building an underground rainwater cistern for irrigation', explanation: 'Trustees chose an underground rainwater cistern supplying 85% of glasshouse irrigation.', points: 1 },
      { question_number: 14, question_type: 'mcq', prompt: 'What extra benefit does the Annual Friends Card offer on weekdays?', options: ['A. Free admission for one accompanying guest', 'B. Free lunch at the courtyard cafe', 'C. Private greenhouse tours after midnight'], correct_answer: 'A. Free admission for one accompanying guest', explanation: 'It includes free admission for one accompanying guest on weekdays.', points: 1 },
      { question_number: 15, question_type: 'mcq', prompt: 'What is the park’s current policy regarding drinks on site?', options: ['A. No outside food or water may enter the park.', 'B. Single-use plastic bottles are no longer sold; free refill stations are provided.', 'C. Drinks may only be consumed inside the Tropical Dome.'], correct_answer: 'B. Single-use plastic bottles are no longer sold; free refill stations are provided.', explanation: 'Reusable flasks are welcomed and single-use plastic bottles are no longer sold on site.', points: 1 },
      { question_number: 16, question_type: 'mcq', prompt: 'Park Zone: Tropical Cloud Forest Dome (Match A–F)', options: ['A', 'B', 'C', 'D', 'E', 'F'], correct_answer: 'D', explanation: 'Photography tripods are not permitted inside the narrow walkways (D).', points: 1 },
      { question_number: 17, question_type: 'mcq', prompt: 'Park Zone: Historic Orchid Pavilion (Match A–F)', options: ['A', 'B', 'C', 'D', 'E', 'F'], correct_answer: 'B', explanation: 'Temporarily closed until next month for roof glass replacement (B).', points: 1 },
      { question_number: 18, question_type: 'mcq', prompt: 'Park Zone: Alpine Rock Terrace (Match A–F)', options: ['A', 'B', 'C', 'D', 'E', 'F'], correct_answer: 'E', explanation: 'Served by an electric shuttle minibus every 15 minutes (E).', points: 1 },
      { question_number: 19, question_type: 'mcq', prompt: 'Park Zone: Heritage Seed Library (Match A–F)', options: ['A', 'B', 'C', 'D', 'E', 'F'], correct_answer: 'F', explanation: 'Hosts a weekend seed-exchange desk for home gardeners (F).', points: 1 },
      { question_number: 20, question_type: 'mcq', prompt: 'Park Zone: Lakeside Bamboo Walk (Match A–F)', options: ['A', 'B', 'C', 'D', 'E', 'F'], correct_answer: 'C', explanation: 'Recently launched a Friday evening lantern trail (C).', points: 1 },
    ],
  },
];

const LISTENING_PART_3_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-listening-comprehension-practice-1', 2, 'l3-coastal-erosion', 'science'),
  {
    topicId: 'l3-microplastics-tutorial',
    theme: 'science',
    section: {
      title: 'Part 3: Freshwater Microplastics Research Seminar',
      subtitle: 'Questions 21–30 • Academic Discussion (Two Students & Tutor)',
      recommended_minutes: 8,
      source_reference:
        'British Council Listening Format • Unique Generated Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 21,
          to: 25,
          title: 'Questions 21–25',
          instruction: 'Choose the correct letter, A, B or C.',
        },
        {
          from: 26,
          to: 30,
          title: 'Questions 26–30',
          instruction:
            'What action do the students and Dr Patel agree to take for each part of the lab report? Choose the correct letter, A–E, next to Questions 26–30.\n\nOptions:\nA. Shorten it by half\nB. Re-run the measurement using glass containers\nC. Add colour-coded map visuals\nD. Remove it completely\nE. Submit it without further edits',
        },
      ],
      audio_script: `DR PATEL: Sit down, Sana and Liam. Let's look over your draft report on microplastic fibres in the River Ouse. First, Sana, what surprised you most about the water samples you collected downstream from the town?
SANA: We assumed food packaging fragments would make up the bulk of particles, since you see litter along the riverbanks. Instead, over seventy percent of the microscopic fibres under the lens were synthetic laundry textiles—mainly polyester washed out of domestic washing machines.
LIAM: Right, and when we compared dry weeks against heavy rainstorms, microplastic concentrations jumped nearly fourfold right after road runoff entered storm drains, mostly tiny black rubber particles worn off vehicle tyres.
DR PATEL: Very sharp observation—be sure to reference the 2022 Environment Agency catchment study when discussing urban tyre wear. Now, Liam, I spotted a potential contamination risk in your earliest sample batch. What happened on Day One?
LIAM: Embarrassingly, we used standard plastic sampling bottles before switching to glass jars on Day Two. It wasn't the filtration mesh that failed—the plastic lids themselves could have shed stray particles into the control water.
SANA: Should we discard the whole dataset?
DR PATEL: No, Days Two through Five are clean and rigorous. Let's decide clearly on each section of your report. First, your literature review on freshwater ecosystems?
SANA: We spent weeks polishing the citations there.
DR PATEL: And it shows—your literature review is concise and balanced, so submit it without further edits.
LIAM: Fantastic. Second, what about the Day One control samples taken in plastic bottles?
DR PATEL: Because plastic caps compromise accuracy, go back this Thursday and re-run that baseline measurement using sterilised glass containers.
SANA: Got it. Third, our methodology chapter is currently two thousand words long and repeats equipment specs twice.
DR PATEL: Agreed—tighten it up and shorten that chapter by half so readers get straight to your findings.
LIAM: Fourth, our sampling site descriptions along the twelve-kilometre river stretch?
DR PATEL: Pure text coordinates are hard to picture. Add colour-coded map visuals showing upstream rural sites versus urban storm outlets.
SANA: Great idea. Finally, we included a short appendix speculating about marine plastics in the Pacific Ocean.
DR PATEL: Your study is strictly about freshwater catchments—remove that Pacific section completely so your argument stays focused.`,
      passage:
        'ENVIRONMENTAL SCIENCE SEMINAR — FRESHWATER MICROPLASTICS REPORT\nListen to Part 3 carefully using the audio player above before answering Questions 21–30.',
    },
    questions: [
      { question_number: 21, question_type: 'mcq', prompt: 'What made up over 70 percent of the microplastic particles Sana identified downstream?', options: ['A. Broken food packaging pieces', 'B. Synthetic laundry textiles such as polyester', 'C. Fishing nets from local boats'], correct_answer: 'B. Synthetic laundry textiles such as polyester', explanation: 'Sana notes over 70% were synthetic laundry textiles washed out of domestic washing machines.', points: 1 },
      { question_number: 22, question_type: 'mcq', prompt: 'What caused microplastic levels to rise nearly fourfold after heavy rainstorms?', options: ['A. Road runoff carrying tiny vehicle tyre rubber particles', 'B. Agricultural fertilisers dissolving in rainwater', 'C. Factory chimneys releasing smoke'], correct_answer: 'A. Road runoff carrying tiny vehicle tyre rubber particles', explanation: 'Liam explains road runoff carried tiny black rubber particles worn off vehicle tyres.', points: 1 },
      { question_number: 23, question_type: 'mcq', prompt: 'Which source does Dr Patel recommend citing regarding urban tyre wear?', options: ['A. A 1998 local council brochure', 'B. A 2022 Environment Agency catchment study', 'C. A global shipping textbook'], correct_answer: 'B. A 2022 Environment Agency catchment study', explanation: 'Dr Patel recommends referencing the 2022 Environment Agency catchment study.', points: 1 },
      { question_number: 24, question_type: 'mcq', prompt: 'What caused the contamination risk in Liam’s Day One water samples?', options: ['A. Torn filtration mesh', 'B. Using plastic sampling bottles whose lids could shed particles', 'C. Mixing up the labels in the laboratory'], correct_answer: 'B. Using plastic sampling bottles whose lids could shed particles', explanation: 'Liam admits they used plastic sampling bottles before switching to glass jars on Day Two.', points: 1 },
      { question_number: 25, question_type: 'mcq', prompt: 'How does Dr Patel evaluate the samples collected on Days Two through Five?', options: ['A. They must all be thrown away.', 'B. They are clean and methodologically rigorous.', 'C. They need to be sent to another university.'], correct_answer: 'B. They are clean and methodologically rigorous.', explanation: 'Dr Patel confirms Days Two through Five are clean and rigorous.', points: 1 },
      { question_number: 26, question_type: 'mcq', prompt: 'Report Section: Literature review on freshwater ecosystems (Match A–E)', options: ['A', 'B', 'C', 'D', 'E'], correct_answer: 'E', explanation: 'Dr Patel says it is concise and balanced — submit without further edits (E).', points: 1 },
      { question_number: 27, question_type: 'mcq', prompt: 'Report Section: Day One baseline control samples (Match A–E)', options: ['A', 'B', 'C', 'D', 'E'], correct_answer: 'B', explanation: 'Re-run the baseline measurement using sterilised glass containers (B).', points: 1 },
      { question_number: 28, question_type: 'mcq', prompt: 'Report Section: Methodology chapter (Match A–E)', options: ['A', 'B', 'C', 'D', 'E'], correct_answer: 'A', explanation: 'Tighten and shorten the repetitive methodology chapter by half (A).', points: 1 },
      { question_number: 29, question_type: 'mcq', prompt: 'Report Section: River sampling site descriptions (Match A–E)', options: ['A', 'B', 'C', 'D', 'E'], correct_answer: 'C', explanation: 'Add colour-coded map visuals showing rural vs urban outlets (C).', points: 1 },
      { question_number: 30, question_type: 'mcq', prompt: 'Report Section: Pacific Ocean marine plastics appendix (Match A–E)', options: ['A', 'B', 'C', 'D', 'E'], correct_answer: 'D', explanation: 'Remove the Pacific section completely to keep the freshwater focus (D).', points: 1 },
    ],
  },
];

const LISTENING_PART_4_POOL: ModuleBlueprint[] = [
  stripBaseIds('ielts-listening-comprehension-practice-1', 3, 'l4-ancient-amphitheatres', 'history'),
  {
    topicId: 'l4-deep-sea-bioluminescence',
    theme: 'science',
    section: {
      title: 'Part 4: Bioluminescence in Deep-Sea Ecosystems',
      subtitle: 'Questions 31–40 • Academic University Lecture (Monologue)',
      recommended_minutes: 8,
      source_reference:
        'British Council Listening Format • Unique Generated Practice Test (Cambridge IELTS Standard)',
      question_groups: [
        {
          from: 31,
          to: 40,
          title: 'Questions 31–40',
          instruction: 'Complete the lecture notes below. Write ONE WORD ONLY for each answer.',
        },
      ],
      audio_script: `LECTURER: Good afternoon, everyone. In today's marine biology lecture, we descend into the ocean's twilight zone—between two hundred and one thousand metres below the surface—where sunlight fades almost completely and bioluminescence becomes the primary language of survival.

Unlike ordinary electric bulbs, which waste most of their energy as heat, biological light is remarkably efficient cold light. It occurs when a light-emitting molecule called luciferin reacts with oxygen in the presence of a catalytic enzyme known as luciferase. Scientists estimate that over seventy-five percent of deep-sea animals—from jellyfish and squid to dragonfish—produce their own light.

Why is blue the dominant colour of deep-sea bioluminescence? Simply physics: short blue wavelengths travel farthest through clear seawater, whereas red wavelengths are absorbed within the top ten metres. Consequently, most deep-water creatures evolved eyes sensitive almost exclusively to blue light and are effectively blind to red.

This visual blind spot has sparked an extraordinary evolutionary adaptation in the loosejaw dragonfish. Alongside normal blue photophores, this predator emits a rare beam of deep red light from an organ beneath its eye—acting like a private night-vision torch that illuminates crimson shrimp without alerting either its prey or rival predators.

Bioluminescence serves defensive roles as well as hunting strategies. One clever technique is counter-illumination: hatchetfish carry rows of glowing organs along their bellies that match the faint intensity of overhead daylight, erasing their dark silhouettes from predators swimming below. Meanwhile, certain deep-sea shrimp startled by an attacker release a luminous cloud of glowing mucus into the water, blinding the pursuer long enough to escape into darkness.

Beyond pure ecology, deep-sea light chemistry has revolutionised modern biotechnology. Fluorescent proteins originally isolated from Pacific jellyfish are now used worldwide as molecular tags, enabling cancer researchers to watch individual tumours grow and track how living cells respond to experimental drugs under microscopes. For next week's laboratory practical, please review the diagram on chemical light pathways in your handbook.`,
      passage:
        'MARINE BIOLOGY LECTURE — DEEP-SEA BIOLUMINESCENCE\nListen to Part 4 carefully using the audio player above and complete Questions 31–40 using ONE WORD ONLY.',
    },
    questions: [
      { question_number: 31, question_type: 'fill_blank', prompt: 'Oceanic depths between 200 and 1,000 metres are known as the ______ zone. (ONE WORD ONLY)', options: [], correct_answer: 'twilight', explanation: 'The lecturer introduces the ocean’s twilight zone between 200 and 1,000 metres.', points: 1 },
      { question_number: 32, question_type: 'fill_blank', prompt: 'Unlike electric bulbs, biological light wastes very little energy as ______. (ONE WORD ONLY)', options: [], correct_answer: 'heat', explanation: 'Electric bulbs waste energy as heat, whereas biological light is efficient cold light.', points: 1 },
      { question_number: 33, question_type: 'fill_blank', prompt: 'Bioluminescence occurs when a molecule called ______ reacts with oxygen and an enzyme. (ONE WORD ONLY)', options: [], correct_answer: 'luciferin', explanation: 'The light-emitting molecule is luciferin.', points: 1 },
      { question_number: 34, question_type: 'fill_blank', prompt: 'Blue light dominates deep oceans because short blue ______ travel farthest through seawater. (ONE WORD ONLY)', options: [], correct_answer: 'wavelengths', explanation: 'Short blue wavelengths travel farthest through clear seawater.', points: 1 },
      { question_number: 35, question_type: 'fill_blank', prompt: 'The loosejaw dragonfish emits rare red light to spot crimson ______ without warning them. (ONE WORD ONLY)', options: [], correct_answer: 'shrimp', explanation: 'Its private red torch illuminates crimson shrimp.', points: 1 },
      { question_number: 36, question_type: 'fill_blank', prompt: 'Hatchetfish use glowing organs along their bellies to hide their dark ______ from predators below. (ONE WORD ONLY)', options: [], correct_answer: 'silhouettes', explanation: 'Counter-illumination erases their dark silhouettes.', points: 1 },
      { question_number: 37, question_type: 'fill_blank', prompt: 'Startled deep-sea shrimp release a glowing cloud of ______ to blind attacking predators. (ONE WORD ONLY)', options: [], correct_answer: 'mucus', explanation: 'They release a luminous cloud of glowing mucus.', points: 1 },
      { question_number: 38, question_type: 'fill_blank', prompt: 'Fluorescent proteins from Pacific ______ have transformed modern medical biotechnology. (ONE WORD ONLY)', options: [], correct_answer: 'jellyfish', explanation: 'Fluorescent proteins were originally isolated from Pacific jellyfish.', points: 1 },
      { question_number: 39, question_type: 'fill_blank', prompt: 'Scientists use these proteins as molecular ______ to monitor living cells under microscopes. (ONE WORD ONLY)', options: [], correct_answer: 'tags', explanation: 'They are used worldwide as molecular tags.', points: 1 },
      { question_number: 40, question_type: 'fill_blank', prompt: 'Molecular tracking helps cancer researchers watch how cells respond to experimental ______. (ONE WORD ONLY)', options: [], correct_answer: 'drugs', explanation: 'Researchers track how living cells respond to experimental drugs.', points: 1 },
    ],
  },
];

function pickLeastSeen(
  pool: ModuleBlueprint[],
  seenTopics: Set<string>,
  preferredTheme?: string
): ModuleBlueprint {
  const unseen = pool.filter((m) => !seenTopics.has(m.topicId));
  const candidates = unseen.length > 0 ? unseen : pool;
  if (preferredTheme && preferredTheme !== 'random') {
    const themed = candidates.filter((m) => m.theme === preferredTheme);
    if (themed.length > 0) {
      return themed[Math.floor(Math.random() * themed.length)];
    }
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Generates a complete, verified 40-question British Council IELTS Academic Reading
 * or Listening mock test with unseen passages/parts wherever possible.
 */
export function generateBuiltInIeltsTest(params: {
  module: IeltsGeneratorModule;
  seenTopics?: string[];
  theme?: string;
}): GeneratedTestPayload {
  const seen = new Set(params.seenTopics ?? []);
  const shortId = crypto.randomBytes(4).toString('hex');
  const setNumber = (params.seenTopics?.length ?? 0) + 2;

  if (params.module === 'Academic Reading') {
    const p1 = pickLeastSeen(READING_PASSAGE_1_POOL, seen, params.theme);
    const p2 = pickLeastSeen(READING_PASSAGE_2_POOL, seen, params.theme);
    const p3 = pickLeastSeen(READING_PASSAGE_3_POOL, seen, params.theme);
    const chosen = [p1, p2, p3];

    const sections: MockTestSection[] = chosen.map((c, idx) => ({
      ...c.section,
      source_reference:
        'British Council Academic Format • AI-Generated Unique Set (Cambridge IELTS Standard)',
      subtitle:
        idx === 0
          ? 'Questions 1–13 • Spend about 20 minutes on Questions 1–13'
          : idx === 1
            ? 'Questions 14–26 • Spend about 20 minutes on Questions 14–26'
            : 'Questions 27–40 • Spend about 20 minutes on Questions 27–40',
    }));

    const questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> = [];
    let qNum = 1;
    chosen.forEach((mod, sIdx) => {
      for (const q of mod.questions) {
        questions.push({
          ...q,
          section_index: sIdx,
          question_number: qNum++,
        });
      }
    });

    return {
      slug: `ai-gen-ielts-reading-${shortId}`,
      exam_type: 'IELTS',
      category: 'Academic Reading',
      title: `IELTS Academic Reading — Unique Practice Set #${setNumber}`,
      description:
        'Dynamically assembled 60-minute, 40-question IELTS Academic Reading test following the official British Council 3-passage blueprint (Passages 1–3, Q1–40).',
      instructions:
        'TIME ALLOWED: 60 minutes. Answer ALL 40 questions across Reading Passages 1, 2 and 3. You are advised to spend about 20 minutes on each passage. Follow strict word limits (e.g., ONE WORD ONLY). Scores use the official 40-question IELTS Academic Reading band conversion scale (practice estimate only).',
      duration_minutes: 60,
      difficulty: 'Cambridge Academic Band 5.0–9.0',
      sections,
      questions,
      topic_ids: chosen.map((c) => c.topicId),
      generated_by: 'built_in_engine',
    };
  }

  // Listening (4 Parts, 40 Questions, 32 Minutes)
  const seed = Math.floor(Math.random() * 10000) + (params.seenTopics?.length ?? 0) * 7;
  const part1 = buildProceduralListeningPart1(seed);
  const part2 = pickLeastSeen(LISTENING_PART_2_POOL, seen, params.theme);
  const part3 = pickLeastSeen(LISTENING_PART_3_POOL, seen, params.theme);
  const part4 = pickLeastSeen(LISTENING_PART_4_POOL, seen, params.theme);
  const chosen = [part1, part2, part3, part4];

  const sections: MockTestSection[] = chosen.map((c) => ({
    ...c.section,
    source_reference:
      'British Council Listening Format • AI-Generated Unique Set (Cambridge IELTS Standard)',
  }));

  const questions: Array<Omit<MockTestQuestion, 'id' | 'test_id'>> = [];
  let qNum = 1;
  chosen.forEach((mod, sIdx) => {
    for (const q of mod.questions) {
      questions.push({
        ...q,
        section_index: sIdx,
        question_number: qNum++,
      });
    }
  });

  return {
    slug: `ai-gen-ielts-listening-${shortId}`,
    exam_type: 'IELTS',
    category: 'Listening',
    title: `IELTS Listening — Unique Practice Set #${setNumber}`,
    description:
      'Dynamically assembled 32-minute, 40-question IELTS Listening test following the official British Council 4-part progression (Parts 1–4, Q1–40).',
    instructions:
      'TIME ALLOWED: 32 minutes (30 minutes listening + 2 minutes review). Listen carefully to Parts 1–4 using the British English audio player and answer ALL 40 questions. Watch for self-corrections and exact word limits. Scores use the official 40-question IELTS Listening band conversion scale (practice estimate only).',
    duration_minutes: 32,
    difficulty: 'Cambridge Academic Band 5.0–9.0',
    sections,
    questions,
    topic_ids: chosen.map((c) => c.topicId),
    generated_by: 'built_in_engine',
  };
}
