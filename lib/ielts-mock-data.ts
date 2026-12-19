import type { MockTest, MockTestQuestion } from './types';

export type FullMockTest = MockTest & { questions: MockTestQuestion[] };

export const BRITISH_COUNCIL_IELTS_TESTS: FullMockTest[] = [
  /* ═══════════════════════════════════════════════════════════════════════════
   * TEST 1: IELTS ACADEMIC READING — FULL 40-QUESTION MOCK TEST (60 MINUTES)
   * Follows British Council Computer-Delivered IELTS Academic format
   * (3 Passages: Q1–13, Q14–26, Q27–40) modeled on Cambridge IELTS 17–19 style.
   * ═══════════════════════════════════════════════════════════════════════════ */
  {
    id: 'mock-ielts-reading-1',
    slug: 'ielts-academic-reading-practice-1',
    exam_type: 'IELTS',
    category: 'Academic Reading',
    title: 'IELTS Academic Reading — Full Mock Test 1 (British Council Format)',
    description:
      'Full-length 60-minute, 40-question IELTS Academic Reading test following the official British Council 3-passage structure (Q1–13, Q14–26, Q27–40), modeled on Cambridge IELTS Academic Books 17–19 task types and difficulty progression.',
    instructions:
      'TIME ALLOWED: 60 minutes. Answer ALL 40 questions across Reading Passages 1, 2 and 3. You are advised to spend about 20 minutes on each passage. Follow word limits strictly (e.g., ONE WORD ONLY). Your answers are scored using the official 40-question IELTS Academic Reading band conversion scale (practice estimate only).',
    duration_minutes: 60,
    difficulty: 'Cambridge Academic Band 5.0–9.0',
    is_published: true,
    is_sample: true,
    sort_order: 1,
    sections: [
      {
        title: 'Reading Passage 1: The Revival of Underground Cisterns in Arid Cities',
        subtitle: 'Questions 1–13 • Spend about 20 minutes on Questions 1–13',
        recommended_minutes: 20,
        source_reference:
          'British Council Academic Format • Original Practice Test modeled on Cambridge IELTS 17–19',
        question_groups: [
          {
            from: 1,
            to: 6,
            title: 'Questions 1–6',
            instruction:
              'Do the following statements agree with the information given in Reading Passage 1? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.',
          },
          {
            from: 7,
            to: 13,
            title: 'Questions 7–13',
            instruction:
              'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
          },
        ],
        passage: `THE REVIVAL OF UNDERGROUND CISTERNS IN ARID CITIES

For more than two millennia, urban civilisations across the Mediterranean, the Middle East and South Asia survived prolonged dry seasons not by relying on distant reservoirs, but by capturing rainwater directly beneath their streets and courtyards. Subterranean chambers known as cisterns—carved into limestone bedrock or vaulted with waterproof mortar—stored seasonal downpours in cool darkness, shielding precious water from evaporation and airborne contamination. In Constantinople, the sixth-century Basilica Cistern held roughly 80,000 cubic metres beneath a public square, while in arid towns of Rajasthan and Gujarat, stepwells combined storage with shaded social gathering spaces.

During the twentieth century, however, centralised piped networks and motorised groundwater pumps rendered local cisterns largely obsolete. Municipal planners favoured vast concrete dams and long-distance aqueducts, viewing household-scale storage as an antiquated relic. Many historic subterranean vaults were sealed, filled with rubble, or converted into basements and parking garages. Yet this shift introduced a quiet vulnerability: as urban populations multiplied and paved surfaces expanded, seasonal rain could no longer seep into local aquifers. Instead, intense cloudbursts raced across asphalt roads, overwhelming storm drains and causing flash floods, even in cities facing acute drinking-water shortages just months later.

Over the past decade, hydrologists and municipal architects have begun returning to these ancient principles with contemporary engineering. In Jordan, where per-capita water availability ranks among the lowest in the world, building regulations introduced in Amman now require new residential developments above a certain floor area to include underground rainwater harvesting tanks. Similarly, parts of Melbourne and Adelaide have integrated modular subsurface chambers beneath public parks, capturing stormwater runoff that is filtered through engineered sand and gravel layers before irrigating sports fields and street trees.

Modern underground cisterns differ from their historical predecessors in materials and monitoring, though the underlying physics remains unchanged. Rather than hand-trowelled lime plaster, engineers frequently use modular polypropylene crates wrapped in impermeable geomembranes, or precast concrete rings treated with non-toxic sealants. Embedded ultrasonic sensors measure water levels in real time and transmit alerts to municipal control rooms ahead of incoming storms. When heavy rainfall is forecast, automated valves can gradually release stored water into urban canals, freeing up storage capacity to absorb the approaching surge.

Despite these technical advantages, widespread adoption faces economic and governance hurdles. Retrofitting cisterns beneath densely built heritage districts is considerably more expensive than installing them during initial construction, largely because of buried electricity cables, fibre-optic lines and sewer pipes. Maintenance also requires clear accountability: neglected filtration screens quickly accumulate leaf litter and silt, lowering water quality and creating breeding sites for mosquitoes. In several pilot schemes in southern Spain, community cisterns fell into disuse within five years because residents and city authorities disagreed over who should fund routine inspection and cleaning.

Nonetheless, comparative lifecycle analyses suggest that decentralised subterranean storage can substantially reduce a municipality's energy footprint. Pumping desalinated seawater or transporting water hundreds of kilometres over mountain ranges consumes vast quantities of electricity, whereas gravity-fed local cisterns require minimal mechanical energy for non-potable uses such as toilet flushing, cooling towers and landscape irrigation. As erratic rainfall patterns intensify across arid and semi-arid regions, urban planners increasingly regard ancient underground storage not as a nostalgic curiosity, but as a resilient cornerstone of twenty-first-century water security.`,
      },
      {
        title: 'Reading Passage 2: Mycorrhizal Networks — Rethinking Forest Cooperation',
        subtitle: 'Questions 14–26 • Spend about 20 minutes on Questions 14–26',
        recommended_minutes: 20,
        source_reference:
          'British Council Academic Format • Original Practice Test modeled on Cambridge IELTS 17–19',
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
        passage: `MYCORRHIZAL NETWORKS: RETHINKING FOREST COOPERATION

A
Walk across the floor of a temperate woodland and it is easy to imagine each tree standing as an isolated competitor, locked in a silent contest for sunlight, rainfall and soil minerals. Beneath the leaf litter, however, lies an intricate biological web that challenges this strictly individualistic view. Microscopic fungal threads called hyphae colonise the fine root tips of nearly ninety percent of land plants, forming symbiotic partnerships known as mycorrhizas. Because a single fungal individual can attach to the roots of multiple neighbouring trees—sometimes even across different species—these filaments link separate organisms into Common Mycorrhizal Networks, popularly dubbed the "wood wide web".

B
The fundamental transaction between tree and fungus is straightforward chemistry. Trees harness sunlight through photosynthesis to manufacture carbon-rich sugars, delivering as much as thirty percent of this energy downward to their fungal partners. In return, fungal hyphae—far narrower and more extensively branched than plant roots—penetrate tiny soil pores to extract phosphorus, nitrogen and trace minerals that roots alone could never reach. Fossil evidence from early Scottish chert deposits indicates that similar root-fungus alliances existed over 400 million years ago, likely helping ancestral plants colonise barren terrestrial landscapes before true root systems had even evolved.

C
Interest in these underground connections surged in the late 1990s after Canadian forest ecologist Suzanne Simard used radioactive carbon isotopes to trace nutrient flow between paper birch and Douglas fir seedlings. Her experiments demonstrated that carbon moved from shaded or sunlit trees to neighbours via shared fungal filaments, with the direction of transfer shifting seasonally according to which species had surplus energy. Subsequent laboratory studies also suggested that chemical distress signals triggered by insect attacks could travel along fungal conduits, prompting connected plants to synthesise defensive enzymes before pests reached them.

D
Yet in recent years, a growing number of forest biologists have urged caution against overly romantic metaphors depicting forests as altruistic communities led by benevolent "mother trees". In a 2023 meta-analysis published in Nature Ecology & Evolution, researchers led by Justine Karst reviewed hundreds of field studies and concluded that solid proof of resource transfers meaningfully boosting seedling survival in natural, undisturbed forests remains surprisingly scarce. Many widely cited findings, they pointed out, were observed in potted greenhouse setups or relied on experiments where alternative pathways—such as root-to-root diffusion through soil water—were difficult to rule out completely.

E
Evolutionary theorists offer an even more pragmatic interpretation: the fungi, rather than the trees, may be the principal strategists managing the network. From a fungus's perspective, linking multiple host trees acts as a biological insurance policy. If one host is felled by windstorm or disease, the fungal mycelium survives by drawing carbon from its remaining partners. Controlled microcosm experiments have shown that certain fungi actively hoard phosphorus in zones of low demand and redirect it toward hosts offering higher carbon rewards, functioning less like charitable couriers and more like calculating commodities brokers.

F
Even with these scientific debates unresolved, recognising the soil microbiome has begun to reshape commercial forestry practices. Clear-cutting—removing every tree and churning up the topsoil with heavy machinery—destroys delicate hyphal networks and slows the establishment of newly planted saplings. Selective harvesting methods that retain patches of mature, fungus-rich trees allow regenerating seedlings to tap into established microbial communities far more rapidly. Whether the subterranean exchange is ultimately driven by tree kinship or fungal self-interest, ecologists broadly agree that treating forest soil as an inert substrate is a costly oversight.`,
      },
      {
        title: 'Reading Passage 3: The Paradox of Algorithmic Personalisation in Higher Education',
        subtitle: 'Questions 27–40 • Spend about 20 minutes on Questions 27–40',
        recommended_minutes: 20,
        source_reference:
          'British Council Academic Format • Original Practice Test modeled on Cambridge IELTS 17–19',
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
              'Do the following statements agree with the views of the writer in Reading Passage 3? Choose YES if the statement agrees with the views of the writer, NO if the statement contradicts the views of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.',
          },
          {
            from: 37,
            to: 40,
            title: 'Questions 37–40',
            instruction:
              'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
          },
        ],
        passage: `THE PARADOX OF ALGORITHMIC PERSONALISATION IN HIGHER EDUCATION

For decades, educational theorists have lamented the inefficiency of the traditional university lecture hall, where hundreds of undergraduates listen to the same explanation at the same pace regardless of prior preparation. Adaptive learning platforms—software systems powered by machine-learning algorithms—promise to dissolve this uniformity. By tracking every pause, re-read paragraph, quiz hesitation and response pattern, these systems continuously adjust the sequence and difficulty of study materials to match each student's apparent mastery. On paper, algorithmic personalisation appears to deliver the long-elusive dream of individualised tutoring at mass scale.

Empirical evaluations in foundational subjects such as introductory calculus, statistics and organic chemistry have indeed documented measurable gains. Students who enter university with uneven secondary-school preparation often benefit from immediate diagnostic feedback and targeted practice exercises that identify gaps before midterm examinations arrive. Faculty members using dashboard analytics can also spot cohorts struggling with a specific threshold concept—say, thermodynamic entropy or regression bias—and devote precious seminar time to clarifying it rather than guessing where confusion lies.

Nevertheless, a subtler pedagogical tension emerges once personalisation moves beyond procedural drill into open-ended disciplines. Learning is not solely the frictionless acquisition of correct answers; cognitive scientists have long demonstrated that "desirable difficulty"—the productive struggle of grappling with unfamiliar problems, making false starts and revising flawed hypotheses—forges durable conceptual understanding. When an algorithm relentlessly smooths the path by serving hints the instant a learner hesitates, or restricts reading recommendations to topics closely matching past clicks, it risks cultivating brittle fluency: students feel effortlessly confident inside the platform yet falter when confronted with unstructured real-world ambiguity.

A second concern involves the quiet narrowing of intellectual horizons. University education has historically derived much of its transformative value from serendipity—the unexpected conversation in a seminar, the tangential book discovered on an adjacent library shelf, or the awkward encounter with an argument that disrupts one's assumptions. Recommendation engines optimised for engagement and completion rates naturally favour predictability over productive discomfort. Over four years of study, learners steered exclusively toward statistically optimal next steps may graduate with immaculate efficiency metrics while missing the messy interdisciplinary detours that spark original inquiry.

Equally pressing is the question of data governance and student autonomy. Predictive early-warning models designed to flag learners "at risk of attrition" draw heavily on behavioural proxies such as login frequency, submission timestamps and campus Wi-Fi attendance. Critics warn that opaque risk scores can inadvertently become self-fulfilling prophecies: if advisors subtly steer flagged students away from demanding honours tracks or laboratory placements, the algorithm ends up producing the very outcome it purported to forecast. Moreover, treating every study click as institutional telemetry changes the psychological climate of learning, turning private intellectual exploration into a continuously audited performance.

None of these reservations justifies rejecting adaptive technology outright. Rather, they point toward a more disciplined design philosophy in which algorithms serve as transparent instruments under human judgement rather than invisible arbiters of curriculum. Universities that publish how their models weigh data, permit students to inspect and override automated recommendations, and reserve substantial space for ungraded, seminar-based debate are far more likely to reap the diagnostic strengths of personalisation without eroding the intellectual independence that higher education exists to nurture.`,
      },
    ],
    questions: [
      /* ── Passage 1: Q1–6 TRUE / FALSE / NOT GIVEN ── */
      {
        id: 'ir1-q1',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 1,
        question_type: 'true_false_ng',
        prompt:
          'Historic underground cisterns protected stored rainwater from both evaporation and airborne pollutants.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation:
          'Paragraph 1 states that cisterns "stored seasonal downpours in cool darkness, shielding precious water from evaporation and airborne contamination."',
        points: 1,
      },
      {
        id: 'ir1-q2',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 2,
        question_type: 'true_false_ng',
        prompt:
          'The Basilica Cistern in Constantinople was the largest subterranean water chamber ever constructed in the ancient world.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation:
          'Paragraph 1 mentions the Basilica Cistern held roughly 80,000 cubic metres, but makes no comparison claiming it was the largest ever built.',
        points: 1,
      },
      {
        id: 'ir1-q3',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 3,
        question_type: 'true_false_ng',
        prompt:
          'Expanding paved urban areas helped cities recharge their underground aquifers more quickly during heavy storms.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation:
          'Paragraph 2 contradicts this: as paved surfaces expanded, "seasonal rain could no longer seep into local aquifers" and instead caused flash floods.',
        points: 1,
      },
      {
        id: 'ir1-q4',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 4,
        question_type: 'true_false_ng',
        prompt:
          'In Amman, every residential building regardless of its size is legally required to install an underground rainwater tank.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'FALSE',
        explanation:
          'Paragraph 3 specifies that regulations apply only to "new residential developments above a certain floor area", not every residential building.',
        points: 1,
      },
      {
        id: 'ir1-q5',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 5,
        question_type: 'true_false_ng',
        prompt:
          'Automated valves in modern cisterns can discharge stored water before a storm arrives in order to create extra holding space.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'TRUE',
        explanation:
          'Paragraph 4 confirms that when heavy rainfall is forecast, automated valves gradually release stored water into urban canals, "freeing up storage capacity to absorb the approaching surge."',
        points: 1,
      },
      {
        id: 'ir1-q6',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 6,
        question_type: 'true_false_ng',
        prompt:
          'Residents in southern Spain were fined by municipal authorities when community cisterns stopped operating.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation:
          'Paragraph 5 mentions disagreements over who should fund routine inspection and cleaning, but says nothing about residents being fined.',
        points: 1,
      },
      /* ── Passage 1: Q7–13 Note Completion (ONE WORD ONLY) ── */
      {
        id: 'ir1-q7',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 7,
        question_type: 'fill_blank',
        prompt:
          'In parts of India, historic ______ served both as water-storage structures and shaded community meeting areas. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'stepwells',
        explanation:
          'Paragraph 1 states that in Rajasthan and Gujarat, "stepwells combined storage with shaded social gathering spaces."',
        points: 1,
      },
      {
        id: 'ir1-q8',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 8,
        question_type: 'fill_blank',
        prompt:
          'In Australian cities such as Melbourne, runoff stored beneath parks passes through layers of sand and ______ before being used for irrigation. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'gravel',
        explanation:
          'Paragraph 3 states stormwater runoff is "filtered through engineered sand and gravel layers".',
        points: 1,
      },
      {
        id: 'ir1-q9',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 9,
        question_type: 'fill_blank',
        prompt:
          'Unlike traditional lime plaster, contemporary installations often use polypropylene ______ wrapped in waterproof membranes. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'crates',
        explanation:
          'Paragraph 4 notes engineers use "modular polypropylene crates wrapped in impermeable geomembranes".',
        points: 1,
      },
      {
        id: 'ir1-q10',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 10,
        question_type: 'fill_blank',
        prompt:
          'Real-time water levels inside modern tanks are tracked by embedded ______ sensors. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'ultrasonic',
        explanation:
          'Paragraph 4 states "Embedded ultrasonic sensors measure water levels in real time".',
        points: 1,
      },
      {
        id: 'ir1-q11',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 11,
        question_type: 'fill_blank',
        prompt:
          'Installing cisterns in older urban districts is costly due to existing underground utilities such as cables, fibre-optic lines and ______ pipes. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'sewer',
        explanation:
          'Paragraph 5 cites "buried electricity cables, fibre-optic lines and sewer pipes."',
        points: 1,
      },
      {
        id: 'ir1-q12',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 12,
        question_type: 'fill_blank',
        prompt:
          'Poorly maintained screens can clog with leaves and ______, degrading stored water and attracting mosquitoes. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'silt',
        explanation:
          'Paragraph 5 warns that "neglected filtration screens quickly accumulate leaf litter and silt".',
        points: 1,
      },
      {
        id: 'ir1-q13',
        test_id: 'mock-ielts-reading-1',
        section_index: 0,
        question_number: 13,
        question_type: 'fill_blank',
        prompt:
          'Compared with pumping desalinated seawater, local cisterns reduce a city’s overall ______ consumption for non-potable uses. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'energy|electricity',
        explanation:
          'Paragraph 6 highlights that local cisterns reduce a municipality’s energy footprint and require minimal mechanical energy (electricity is also directly referenced).',
        points: 1,
      },

      /* ── Passage 2: Q14–19 Matching Paragraph Information (A–F) ── */
      {
        id: 'ir1-q14',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 14,
        question_type: 'mcq',
        prompt:
          'Which paragraph mentions ancient geological evidence showing that plant-fungus partnerships predate modern root systems?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'B',
        explanation:
          'Paragraph B cites fossil evidence from early Scottish chert deposits over 400 million years old before true roots evolved.',
        points: 1,
      },
      {
        id: 'ir1-q15',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 15,
        question_type: 'mcq',
        prompt:
          'Which paragraph describes a methodological criticism that earlier experiments could not fully exclude nutrient travel through soil water?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'D',
        explanation:
          'Paragraph D reports Justine Karst’s 2023 review noting alternative pathways like "root-to-root diffusion through soil water" were hard to rule out.',
        points: 1,
      },
      {
        id: 'ir1-q16',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 16,
        question_type: 'mcq',
        prompt:
          'Which paragraph explains how commercial timber harvesting methods are being modified to protect underground fungal webs?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'F',
        explanation:
          'Paragraph F contrasts destructive clear-cutting with selective harvesting that preserves mature fungus-rich trees.',
        points: 1,
      },
      {
        id: 'ir1-q17',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 17,
        question_type: 'mcq',
        prompt:
          'Which paragraph compares fungal nutrient allocation to commercial trading behaviour?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'E',
        explanation:
          'Paragraph E describes fungi hoarding phosphorus and redirecting it toward higher carbon rewards, acting "more like calculating commodities brokers."',
        points: 1,
      },
      {
        id: 'ir1-q18',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 18,
        question_type: 'mcq',
        prompt:
          'Which paragraph refers to chemical warnings sent through fungal threads when plants are attacked by insects?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'C',
        explanation:
          'Paragraph C explains that chemical distress signals triggered by insect attacks could travel along fungal conduits to trigger defensive enzymes.',
        points: 1,
      },
      {
        id: 'ir1-q19',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 19,
        question_type: 'mcq',
        prompt:
          'Which paragraph states the approximate proportion of terrestrial plant species that form mycorrhizal associations?',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'A',
        explanation:
          'Paragraph A notes hyphae colonise the fine root tips of "nearly ninety percent of land plants."',
        points: 1,
      },

      /* ── Passage 2: Q20–23 Multiple Choice (A–D) ── */
      {
        id: 'ir1-q20',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 20,
        question_type: 'mcq',
        prompt: 'According to Paragraph B, why are fungal hyphae more effective than plant roots at absorbing certain soil nutrients?',
        options: [
          'A. They manufacture their own sugars without sunlight.',
          'B. They are much thinner and more extensively branched, allowing access to tiny soil pores.',
          'C. They grow only in warm tropical climates.',
          'D. They dissolve solid granite into liquid phosphorus.',
        ],
        correct_answer:
          'B. They are much thinner and more extensively branched, allowing access to tiny soil pores.',
        explanation:
          'Paragraph B explains hyphae are "far narrower and more extensively branched than plant roots", enabling them to penetrate tiny soil pores.',
        points: 1,
      },
      {
        id: 'ir1-q21',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 21,
        question_type: 'mcq',
        prompt: 'What did Suzanne Simard’s late-1990s isotope experiments reveal about carbon transfer between paper birch and Douglas fir?',
        options: [
          'A. Carbon flowed exclusively from Douglas fir to paper birch all year.',
          'B. The direction of carbon flow changed depending on the season and which species had excess energy.',
          'C. Only mature trees over fifty years old could exchange carbon.',
          'D. Carbon transfer stopped completely whenever trees were shaded.',
        ],
        correct_answer:
          'B. The direction of carbon flow changed depending on the season and which species had excess energy.',
        explanation:
          'Paragraph C states "the direction of transfer shifting seasonally according to which species had surplus energy."',
        points: 1,
      },
      {
        id: 'ir1-q22',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 22,
        question_type: 'mcq',
        prompt: 'What was the main conclusion of the 2023 meta-analysis led by Justine Karst?',
        options: [
          'A. Common Mycorrhizal Networks do not exist in temperate forests.',
          'B. Greenhouse studies are completely invalid for studying soil fungi.',
          'C. Strong evidence that fungal transfers significantly improve seedling survival in wild forests is still limited.',
          'D. Trees actively prevent fungi from connecting to neighbouring species.',
        ],
        correct_answer:
          'C. Strong evidence that fungal transfers significantly improve seedling survival in wild forests is still limited.',
        explanation:
          'Paragraph D reports Karst’s team concluded that solid proof of transfers meaningfully boosting seedling survival in undisturbed natural forests remains scarce.',
        points: 1,
      },
      {
        id: 'ir1-q23',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 23,
        question_type: 'mcq',
        prompt: 'Why do evolutionary theorists in Paragraph E call linking multiple host trees a "biological insurance policy" for fungi?',
        options: [
          'A. It stops windstorms from knocking down tall trees.',
          'B. It allows the fungus to survive on remaining hosts if one host tree dies.',
          'C. It doubles the rate of photosynthesis in winter.',
          'D. It eliminates competition from insect pests.',
        ],
        correct_answer:
          'B. It allows the fungus to survive on remaining hosts if one host tree dies.',
        explanation:
          'Paragraph E explains that if one host is felled by windstorm or disease, the fungal mycelium survives by drawing carbon from its remaining partners.',
        points: 1,
      },

      /* ── Passage 2: Q24–26 Summary Completion (ONE WORD ONLY) ── */
      {
        id: 'ir1-q24',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 24,
        question_type: 'fill_blank',
        prompt:
          'Trees send up to thirty percent of the carbon-rich ______ produced during photosynthesis to their fungal partners. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'sugars',
        explanation:
          'Paragraph B states trees manufacture "carbon-rich sugars, delivering as much as thirty percent of this energy downward".',
        points: 1,
      },
      {
        id: 'ir1-q25',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 25,
        question_type: 'fill_blank',
        prompt:
          'When heavy machinery disturbs forest ______ during clear-cutting, newly planted saplings struggle to establish quickly. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'topsoil',
        explanation:
          'Paragraph F explains that clear-cutting involves "churning up the topsoil with heavy machinery", destroying hyphal networks.',
        points: 1,
      },
      {
        id: 'ir1-q26',
        test_id: 'mock-ielts-reading-1',
        section_index: 1,
        question_number: 26,
        question_type: 'fill_blank',
        prompt:
          'Ecologists agree that forestry planners should no longer treat woodland soil as an ______ medium. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'inert',
        explanation:
          'The final sentence of Paragraph F concludes "treating forest soil as an inert substrate is a costly oversight."',
        points: 1,
      },

      /* ── Passage 3: Q27–31 Multiple Choice (A–D) ── */
      {
        id: 'ir1-q27',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 27,
        question_type: 'mcq',
        prompt: 'What problem of conventional university lectures do adaptive learning platforms aim to solve?',
        options: [
          'A. Lectures are too short to cover complex textbooks.',
          'B. Every student receives the exact same explanation at the same pace despite differing backgrounds.',
          'C. Professors refuse to teach introductory mathematics courses.',
          'D. Lecture halls lack reliable wireless internet connections.',
        ],
        correct_answer:
          'B. Every student receives the exact same explanation at the same pace despite differing backgrounds.',
        explanation:
          'Paragraph 1 describes the inefficiency of hundreds of undergraduates listening to the same explanation at the same pace regardless of prior preparation.',
        points: 1,
      },
      {
        id: 'ir1-q28',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 28,
        question_type: 'mcq',
        prompt: 'How can faculty members make productive use of dashboard analytics according to Paragraph 2?',
        options: [
          'A. By replacing all in-person seminars with automated quizzes',
          'B. By pinpointing difficult concepts troubling a class and addressing them in seminars',
          'C. By automatically expelling students who miss two deadlines',
          'D. By eliminating midterm examinations altogether',
        ],
        correct_answer:
          'B. By pinpointing difficult concepts troubling a class and addressing them in seminars',
        explanation:
          'Paragraph 2 notes faculty can spot cohorts struggling with a threshold concept and devote seminar time to clarifying it.',
        points: 1,
      },
      {
        id: 'ir1-q29',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 29,
        question_type: 'mcq',
        prompt: 'What does the writer mean by "brittle fluency" in Paragraph 3?',
        options: [
          'A. Learning a foreign language too slowly to pass oral exams',
          'B. Feeling confident inside guided software but struggling when facing unstructured real-world problems',
          'C. Refusing to accept hints during computerised exercises',
          'D. Memorising outdated scientific formulas from printed manuals',
        ],
        correct_answer:
          'B. Feeling confident inside guided software but struggling when facing unstructured real-world problems',
        explanation:
          'Paragraph 3 defines brittle fluency right after the colon: "students feel effortlessly confident inside the platform yet falter when confronted with unstructured real-world ambiguity."',
        points: 1,
      },
      {
        id: 'ir1-q30',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 30,
        question_type: 'mcq',
        prompt: 'Why might predictive attrition risk scores become "self-fulfilling prophecies" in Paragraph 5?',
        options: [
          'A. Students deliberately lower their grades to test the software.',
          'B. Advisors may steer flagged learners away from rigorous opportunities, contributing to the predicted outcome.',
          'C. Campus Wi-Fi routers frequently fail during exam week.',
          'D. Algorithms delete completed assignments from university servers.',
        ],
        correct_answer:
          'B. Advisors may steer flagged learners away from rigorous opportunities, contributing to the predicted outcome.',
        explanation:
          'Paragraph 5 explains that if advisors steer flagged students away from demanding honours tracks or labs, the algorithm helps produce the outcome it forecast.',
        points: 1,
      },
      {
        id: 'ir1-q31',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 31,
        question_type: 'mcq',
        prompt: 'What overarching recommendation does the writer make in the final paragraph?',
        options: [
          'A. Universities should ban all adaptive learning platforms immediately.',
          'B. Algorithms should replace human advisors to reduce bias.',
          'C. Adaptive tools should remain transparent, overrideable aids balanced with human-led seminar debate.',
          'D. Only science and engineering faculties should be allowed to purchase software.',
        ],
        correct_answer:
          'C. Adaptive tools should remain transparent, overrideable aids balanced with human-led seminar debate.',
        explanation:
          'Paragraph 6 argues for transparent instruments under human judgement where students can inspect/override recommendations alongside ungraded seminar debate.',
        points: 1,
      },

      /* ── Passage 3: Q32–36 YES / NO / NOT GIVEN ── */
      {
        id: 'ir1-q32',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 32,
        question_type: 'mcq',
        prompt:
          'Adaptive platforms have shown clear benefits for students entering university with uneven preparation in foundational technical courses.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation:
          'Paragraph 2 explicitly agrees that empirical evaluations in calculus, statistics and chemistry document measurable gains for students with uneven secondary preparation.',
        points: 1,
      },
      {
        id: 'ir1-q33',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 33,
        question_type: 'mcq',
        prompt:
          'Removing all frustration and hesitation from the study process guarantees deeper long-term understanding.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation:
          'Paragraph 3 argues the opposite: "desirable difficulty"—productive struggle and revising flawed hypotheses—forges durable understanding, whereas frictionless hints risk brittle fluency.',
        points: 1,
      },
      {
        id: 'ir1-q34',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 34,
        question_type: 'mcq',
        prompt:
          'Most university students prefer algorithmic reading lists to browsing physical library shelves.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NOT GIVEN',
        explanation:
          'Paragraph 4 mentions the serendipity of library shelves, but never reports what most students personally prefer.',
        points: 1,
      },
      {
        id: 'ir1-q35',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 35,
        question_type: 'mcq',
        prompt:
          'Continuous monitoring of study clicks can alter the psychological atmosphere of private intellectual exploration.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'YES',
        explanation:
          'Paragraph 5 states that treating every study click as telemetry "changes the psychological climate of learning, turning private intellectual exploration into a continuously audited performance."',
        points: 1,
      },
      {
        id: 'ir1-q36',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 36,
        question_type: 'mcq',
        prompt:
          'Universities should completely abandon adaptive software because its ethical risks outweigh every educational benefit.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correct_answer: 'NO',
        explanation:
          'Paragraph 6 opens with "None of these reservations justifies rejecting adaptive technology outright."',
        points: 1,
      },

      /* ── Passage 3: Q37–40 Summary Completion (ONE WORD ONLY) ── */
      {
        id: 'ir1-q37',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 37,
        question_type: 'fill_blank',
        prompt:
          'Cognitive scientists use the term "desirable ______" to describe the productive struggle that strengthens deep learning. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'difficulty',
        explanation:
          'Paragraph 3 highlights "desirable difficulty"—grappling with unfamiliar problems and revising hypotheses.',
        points: 1,
      },
      {
        id: 'ir1-q38',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 38,
        question_type: 'fill_blank',
        prompt:
          'Traditional campus education benefits from ______—unexpected intellectual encounters that challenge existing beliefs. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'serendipity',
        explanation:
          'Paragraph 4 states university education has historically derived value from "serendipity".',
        points: 1,
      },
      {
        id: 'ir1-q39',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 39,
        question_type: 'fill_blank',
        prompt:
          'Early-warning systems often analyse behavioural ______ such as login frequency and submission timestamps. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'proxies',
        explanation:
          'Paragraph 5 states predictive models "draw heavily on behavioural proxies such as login frequency".',
        points: 1,
      },
      {
        id: 'ir1-q40',
        test_id: 'mock-ielts-reading-1',
        section_index: 2,
        question_number: 40,
        question_type: 'fill_blank',
        prompt:
          'To protect student ______, universities should let learners inspect and override automated suggestions. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'autonomy|independence',
        explanation:
          'Paragraph 5 raises "student autonomy" and Paragraph 6 emphasises preserving "intellectual independence"; both are accepted.',
        points: 1,
      },
    ],
  },

  /* ═══════════════════════════════════════════════════════════════════════════
   * TEST 2: IELTS ACADEMIC LISTENING — FULL 40-QUESTION MOCK TEST (30 MINUTES)
   * Follows British Council Computer-Delivered IELTS Listening format
   * (4 Parts: Q1–10, Q11–20, Q21–30, Q31–40) modeled on Cambridge IELTS 17–19.
   * ═══════════════════════════════════════════════════════════════════════════ */
  {
    id: 'mock-ielts-listening-1',
    slug: 'ielts-listening-comprehension-practice-1',
    exam_type: 'IELTS',
    category: 'Listening',
    title: 'IELTS Listening — Full Mock Test 1 (British Council Format)',
    description:
      'Full-length 30-minute, 40-question IELTS Listening test following the official British Council 4-part progression (Part 1 everyday dialogue, Part 2 public monologue, Part 3 academic discussion, Part 4 university lecture), modeled on Cambridge IELTS Books 17–19.',
    instructions:
      'TIME ALLOWED: 30 minutes (plus 2 minutes review time built into the timer — 32 minutes total). Listen carefully to each part using the built-in British English audio player and answer ALL 40 questions. Pay strict attention to word limits (e.g., ONE WORD AND/OR A NUMBER). Scores are calculated using the official 40-question IELTS Listening band scale (practice estimate only).',
    duration_minutes: 32,
    difficulty: 'Cambridge Academic Band 5.0–9.0',
    is_published: true,
    is_sample: true,
    sort_order: 2,
    sections: [
      {
        title: 'Part 1: International Student Homestay Registration',
        subtitle: 'Questions 1–10 • Everyday Social Conversation (Two Speakers)',
        recommended_minutes: 7,
        source_reference:
          'British Council Listening Format • Original Practice Test modeled on Cambridge IELTS 17–19',
        question_groups: [
          {
            from: 1,
            to: 10,
            title: 'Questions 1–10',
            instruction:
              'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
          },
        ],
        audio_script: `COORDINATOR: Good morning, Greenfield University Accommodation Office, Hannah speaking. How can I help you?
STUDENT: Hello, I'm an incoming postgraduate student from Lahore and I'd like to register for the homestay programme for the autumn term.
COORDINATOR: Lovely! Let me open a new application form for you. Could I start with your surname, please?
STUDENT: Yes, it's Qureshi—spelled Q-U-R-E-S-H-I. First name Bilal.
COORDINATOR: Great, Bilal Qureshi. And which department will you be joining?
STUDENT: I'm doing an MSc in Civil Engineering, though my orientation starts at the main campus.
COORDINATOR: Noted—Engineering. When are you due to arrive in the city?
STUDENT: Originally my flight was on the 12th of September, but the airline moved it, so now I land on the 14th of September.
COORDINATOR: Okay, arrival date 14 September. And how long would you like to stay with a host family? The minimum is four weeks.
STUDENT: I think twelve weeks will give me enough time to settle in before looking for a shared flat.
COORDINATOR: Twelve weeks, perfect. Now let's check your preferences. Do you have any dietary requirements?
STUDENT: Yes, please—I need halal meals. I don't have any food allergies.
COORDINATOR: No problem at all, several of our accredited families offer halal cooking. What about pets in the house?
STUDENT: Cats are fine, actually I grew up with them, but I'd prefer no dogs because of a mild allergy.
COORDINATOR: Got it—no dogs. Now, regarding location: hosts within walking distance of campus cost two hundred and forty pounds per week, whereas hosts near the bus corridor in Westbury cost one hundred and ninety-five pounds per week, including breakfast and evening meals.
STUDENT: One hundred and ninety-five pounds sounds much better for my budget. How long is the bus journey from Westbury?
COORDINATOR: Usually around twenty minutes, and buses run every ten minutes on weekdays. Would you like us to arrange airport pickup? That's an optional flat fee of forty-five pounds.
STUDENT: Yes, please! Carrying two heavy suitcases on the train would be exhausting.
COORDINATOR: Wonderful. To confirm the booking, there is a refundable security deposit of one hundred and fifty pounds, payable online once we send your host match. Finally, could I take an emergency contact number or your current postcode? Actually, let's take your passport reference—wait, no, we collect that later. Just tell me your favourite hobby so we can match you with a compatible family!
STUDENT: I really enjoy photography, especially landscapes and historic buildings.
COORDINATOR: Brilliant—photography! I'll email your placement details by Friday.`,
        passage:
          'GREENFIELD UNIVERSITY — HOMESTAY APPLICATION FORM\nUse the British English audio player above to listen to Part 1 and complete Questions 1–10. Watch carefully for self-corrections and exact numbers.',
      },
      {
        title: 'Part 2: Riverside Civic Sports & Heritage Centre',
        subtitle: 'Questions 11–20 • Everyday Public Monologue',
        recommended_minutes: 8,
        source_reference:
          'British Council Listening Format • Original Practice Test modeled on Cambridge IELTS 17–19',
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
              'What special feature or update applies to each facility at the Riverside Centre? Choose FIVE answers from the box and select the correct letter, A–F, next to Questions 16–20.\n\nBox of Features:\nA. Newly extended evening opening hours\nB. Temporarily closed for roof repairs\nC. Free entry for full-time students\nD. Requires advance online booking\nE. Recently fitted with solar heating\nF. Offers free beginner coaching on Saturdays',
          },
        ],
        audio_script: `GUIDE: Welcome, everyone, to the Riverside Civic Sports and Heritage Centre! Before we begin our walking tour, I'd like to give you a brief overview of how the centre developed and what's new this season.

The building you're standing in actually began life in 1894 as a Victorian cotton warehouse. When textile manufacturing declined in the 1960s, the council nearly demolished it to build a multi-storey car park. Thankfully, local residents campaigned to preserve the red-brick facade, and in 1988 it reopened as a community sports hall.

Last year, we completed our biggest renovation in three decades. The main reason for the refurbishment wasn't to add more parking—we actually reduced parking spaces to encourage cycling—it was to make the entire complex step-free and wheelchair accessible, alongside modernising our heating systems.

If you're thinking of joining as a member, there are three options. Our Peak Membership covers all hours and classes. However, for students and retired visitors, the Off-Peak Pass is the most popular choice because it includes unlimited swimming and gym access between nine in the morning and four in the afternoon on weekdays at nearly half the standard cost.

Before you head to the cafe, please note our new safety rule in the main locker corridor: traditional coin-operated padlocks have been phased out, so you'll need to tap your digital membership wristband—or borrow a temporary guest card from reception—to lock your belongings.

Now, let me quickly highlight five key facilities you'll see on the tour today so you know what to expect. First, the Olympic-length Indoor Pool has just had rooftop solar panels installed, so the water is now heated almost entirely by solar energy. Second, our Indoor Climbing Wall is hugely popular on weekends, and we now run free introductory coaching sessions for beginners every Saturday morning. Third, the Heritage Gallery upstairs—which displays photographs of the old river docks—is completely free to enter for anyone holding a valid full-time student card. Fourth, please be aware that the Squash Courts on the east side are currently shut for two weeks while contractors replace damaged skylights in the roof. Finally, our Community Fitness Studio has proven so busy that you can no longer just drop in—all yoga and circuit classes must now be reserved online in advance through our app.`,
        passage:
          'RIVERSIDE CIVIC SPORTS & HERITAGE CENTRE — VISITOR BRIEFING\nListen to Part 2 carefully using the audio player above before answering Questions 11–20.',
      },
      {
        title: 'Part 3: Coastal Erosion Field Study Tutorial',
        subtitle: 'Questions 21–30 • Academic Discussion (Two Students & Tutor)',
        recommended_minutes: 8,
        source_reference:
          'British Council Listening Format • Original Practice Test modeled on Cambridge IELTS 17–19',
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
              'What decision do the students and tutor reach about each part of the dissertation project? Choose the correct letter, A–E, next to Questions 26–30.\n\nOptions:\nA. Cut it from the final report\nB. Repeat it with a larger sample\nC. Present it as an appendix rather than in the main text\nD. Ask another department for technical support\nE. Keep it exactly as currently drafted',
          },
        ],
        audio_script: `TUTOR: Come in, Maya and Daniel. Let's review your draft progress on the North Norfolk coastal erosion field study. Overall, your fieldwork log is thorough, though there are a few areas we should tighten before submission. Maya, what surprised you most during the cliff-line measurements?
MAYA: Well, we expected winter storm waves to be the main cause of cliff collapse, and of course they matter. What we didn't anticipate was how much groundwater seeping down through the clay layers weakened the cliffs from behind, even during calm weeks.
DANIEL: Yes, and comparing our drone photos with the 1995 Ordnance Survey maps showed that sections protected by concrete sea walls were actually accelerating erosion on the unprotected beaches right next to them.
TUTOR: That's a classic coastal engineering trade-off—make sure you cite the 2021 British Geological Survey paper on sediment starvation there. Now, Daniel, I noticed your resident questionnaire only had eighteen responses. Why was the turnout lower than planned?
DANIEL: Honestly, we handed out printed forms on a rainy Tuesday morning when most local business owners were busy or away. Looking back, timing was our biggest mistake—it wasn't that residents didn't care about the topic.
MAYA: Should we include the questionnaire results at all if the sample is small?
TUTOR: Well, don't throw away the effort, but definitely don't draw sweeping statistical claims from eighteen people. Frame it transparently as exploratory qualitative feedback, or better yet, let's decide on each component systematically.
MAYA: Okay, let's check the five sections. First, the historical map comparison from 1950 to 2024?
TUTOR: That section is rock solid—the methodology and citations are clear, so keep it exactly as currently drafted.
DANIEL: Great. What about the sediment grain-size laboratory tests? Our lab microscope had a calibration issue last week.
TUTOR: Since the Geography lab is fully booked, contact the Earth Sciences department—they have a laser particle analyser and have offered to help undergraduates with technical processing.
MAYA: Brilliant, we'll email Earth Sciences today. Third, what should we do with our raw tidal-gauge tables? They take up twelve full pages.
TUTOR: Twelve pages of raw numbers will disrupt the reader's flow. Summarise the trends in a single graph in Chapter Three, and move the full raw tidal tables to an appendix at the back.
DANIEL: Makes sense. Fourth, our resident survey?
TUTOR: Because eighteen responses isn't representative, go back next Saturday afternoon and repeat the survey with at least sixty participants so your social impact chapter carries weight.
MAYA: Understood—Saturday afternoon will be much livelier. Finally, what about the short section we wrote comparing Norfolk cliffs with Australian coral reefs?
TUTOR: To be honest, coral reefs involve completely different geological processes and dilute your focus. Cut that comparison from the final report so you stay strictly within the 6,000-word limit.`,
        passage:
          'GEOGRAPHY DISSERTATION TUTORIAL — NORTH NORFOLK COASTAL EROSION\nListen to Part 3 carefully using the audio player above before answering Questions 21–30.',
      },
      {
        title: 'Part 4: The Architecture and Acoustics of Ancient Amphitheatres',
        subtitle: 'Questions 31–40 • Academic University Lecture (Monologue)',
        recommended_minutes: 8,
        source_reference:
          'British Council Listening Format • Original Practice Test modeled on Cambridge IELTS 17–19',
        question_groups: [
          {
            from: 31,
            to: 40,
            title: 'Questions 31–40',
            instruction:
              'Complete the lecture notes below. Write ONE WORD ONLY for each answer.',
          },
        ],
        audio_script: `LECTURER: Good afternoon, everyone. In today's architectural acoustics lecture, we turn to one of antiquity's most celebrated engineering achievements: the open-air Greek theatre, and specifically the remarkable theatre at Epidaurus, built in the fourth century BCE.

Visitors standing in the topmost row—nearly sixty metres away from the circular stage—are famously amazed to hear an actor's whisper, or even the rustle of a paper, without any electronic amplification. For decades, popular guidebooks credited prevailing breezes, theatrical masks acting as megaphones, or mysterious geometric proportions. However, acoustic measurements conducted by physicists in 2007 revealed a far more fascinating physical mechanism.

First, look at site selection. Greek architects almost always carved theatres into a natural hillside, using the earth itself to support the steep slope of the seating tiers. This steep gradient served two purposes: it gave spectators unobstructed sightlines and ensured that sound waves travelling directly from the performer were not absorbed by the clothing and bodies of audiences seated lower down.

Second, and most crucially, consider the material and geometry of the benches. At Epidaurus, the stepped rows are constructed from corrugated limestone blocks. Acoustic researchers discovered that this ribbed surface acts as a natural acoustic filter. Specifically, the spaced limestone steps suppress low-frequency background noise—such as wind rustling through nearby pine trees and the low murmur of the crowd—while cleanly reflecting high-frequency speech sounds upward toward the audience.

Even more remarkably, the human brain assists in this phenomenon through a perceptual effect known as virtual pitch. Although the limestone filter removes some of the lowest frequencies of an actor's voice, the listener's auditory cortex automatically reconstructs the missing bass tones from the remaining harmonics, making the voice sound rich and natural rather than thin.

By contrast, later Roman amphitheatres were often freestanding structures built on flat ground using concrete arches and vaults rather than hillsides. While these arenas accommodated massive crowds for gladiatorial spectacles, their oval geometry and high surrounding walls introduced prolonged echoes that made subtle spoken drama far harder to follow.

Today, modern concert-hall designers still study ancient open-air acoustics. Rather than relying solely on digital loudspeakers, contemporary outdoor pavilions increasingly incorporate stepped timber canopies and angled baffles inspired by classical geometry to project clear, unamplified music to thousands of listeners. Before next week's seminar, please read Chapter Four of your coursepack on modern acoustic modelling.`,
        passage:
          'ARCHITECTURAL ACOUSTICS LECTURE — ANCIENT AMPHITHEATRES\nListen to Part 4 carefully using the audio player above and complete the lecture notes in Questions 31–40 using ONE WORD ONLY.',
      },
    ],
    questions: [
      /* ── Part 1: Q1–10 Form Completion (ONE WORD AND/OR A NUMBER) ── */
      {
        id: 'il1-q1',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 1,
        question_type: 'fill_blank',
        prompt: 'Applicant Surname: ______ (ONE WORD ONLY)',
        options: [],
        correct_answer: 'Qureshi',
        explanation: 'The student spells his surname: Q-U-R-E-S-H-I.',
        points: 1,
      },
      {
        id: 'il1-q2',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 2,
        question_type: 'fill_blank',
        prompt: 'Academic Department: Civil ______ (ONE WORD ONLY)',
        options: [],
        correct_answer: 'Engineering',
        explanation: 'Bilal states he is doing an MSc in Civil Engineering.',
        points: 1,
      },
      {
        id: 'il1-q3',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 3,
        question_type: 'fill_blank',
        prompt: 'Confirmed Arrival Date: ______ September (A NUMBER)',
        options: [],
        correct_answer: '14|14th|fourteen',
        explanation: 'His flight was originally on the 12th, but was moved to the 14th of September (classic IELTS distractor).',
        points: 1,
      },
      {
        id: 'il1-q4',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 4,
        question_type: 'fill_blank',
        prompt: 'Requested Duration of Homestay: ______ weeks (A NUMBER OR WORD)',
        options: [],
        correct_answer: '12|twelve',
        explanation: 'The minimum is 4 weeks, and Bilal chooses 12 weeks.',
        points: 1,
      },
      {
        id: 'il1-q5',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 5,
        question_type: 'fill_blank',
        prompt: 'Dietary Requirement: ______ meals (ONE WORD ONLY)',
        options: [],
        correct_answer: 'halal',
        explanation: 'Bilal specifically requests halal meals.',
        points: 1,
      },
      {
        id: 'il1-q6',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 6,
        question_type: 'fill_blank',
        prompt: 'Pet Restriction: No ______ due to mild allergy (ONE WORD ONLY)',
        options: [],
        correct_answer: 'dogs',
        explanation: 'Cats are fine, but he prefers no dogs because of a mild allergy.',
        points: 1,
      },
      {
        id: 'il1-q7',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 7,
        question_type: 'fill_blank',
        prompt: 'Chosen Weekly Rent (Westbury area): £______ per week (A NUMBER)',
        options: [],
        correct_answer: '195',
        explanation: 'He selects the Westbury option at £195 per week instead of £240 near campus.',
        points: 1,
      },
      {
        id: 'il1-q8',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 8,
        question_type: 'fill_blank',
        prompt: 'Typical Bus Journey Time to Campus: ______ minutes (A NUMBER OR WORD)',
        options: [],
        correct_answer: '20|twenty',
        explanation: 'Hannah says the bus journey takes around twenty minutes (buses run every 10 minutes — distractor).',
        points: 1,
      },
      {
        id: 'il1-q9',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 9,
        question_type: 'fill_blank',
        prompt: 'Optional Airport Pickup Fee: £______ (A NUMBER OR WORD)',
        options: [],
        correct_answer: '45|forty-five',
        explanation: 'Airport pickup is a flat fee of £45 (the £150 figure is the security deposit).',
        points: 1,
      },
      {
        id: 'il1-q10',
        test_id: 'mock-ielts-listening-1',
        section_index: 0,
        question_number: 10,
        question_type: 'fill_blank',
        prompt: 'Student Hobby for Host Matching: ______ (ONE WORD ONLY)',
        options: [],
        correct_answer: 'photography',
        explanation: 'Bilal says he really enjoys photography.',
        points: 1,
      },

      /* ── Part 2: Q11–15 Multiple Choice (A–C) ── */
      {
        id: 'il1-q11',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 11,
        question_type: 'mcq',
        prompt: 'What was the Riverside Centre building originally used for in 1894?',
        options: [
          'A. A multi-storey car park',
          'B. A Victorian cotton warehouse',
          'C. A public swimming bath',
        ],
        correct_answer: 'B. A Victorian cotton warehouse',
        explanation: 'The guide states the building began life in 1894 as a Victorian cotton warehouse.',
        points: 1,
      },
      {
        id: 'il1-q12',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 12,
        question_type: 'mcq',
        prompt: 'Why was the building saved from demolition in the 1960s?',
        options: [
          'A. Local residents campaigned to protect its red-brick exterior.',
          'B. Textile manufacturing suddenly revived.',
          'C. A private hotel chain purchased the land.',
        ],
        correct_answer: 'A. Local residents campaigned to protect its red-brick exterior.',
        explanation: 'Local residents campaigned to preserve the red-brick facade.',
        points: 1,
      },
      {
        id: 'il1-q13',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 13,
        question_type: 'mcq',
        prompt: 'What was the main purpose of last year’s major renovation?',
        options: [
          'A. Expanding the car park for weekend visitors',
          'B. Making the entire complex step-free and wheelchair accessible',
          'C. Building an outdoor athletics track',
        ],
        correct_answer: 'B. Making the entire complex step-free and wheelchair accessible',
        explanation: 'Parking was actually reduced; the main reason was step-free wheelchair accessibility.',
        points: 1,
      },
      {
        id: 'il1-q14',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 14,
        question_type: 'mcq',
        prompt: 'Why is the Off-Peak Pass especially popular with students?',
        options: [
          'A. It includes free personal training every evening.',
          'B. It provides weekday daytime gym and pool access at nearly half price.',
          'C. It allows guests to bring three friends free of charge.',
        ],
        correct_answer: 'B. It provides weekday daytime gym and pool access at nearly half price.',
        explanation: 'Off-Peak Pass gives unlimited swimming and gym access from 9 am to 4 pm on weekdays at nearly half cost.',
        points: 1,
      },
      {
        id: 'il1-q15',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 15,
        question_type: 'mcq',
        prompt: 'How do visitors now operate lockers in the main corridor?',
        options: [
          'A. By inserting a one-pound coin',
          'B. By tapping a digital wristband or temporary guest card',
          'C. By bringing their own combination padlock',
        ],
        correct_answer: 'B. By tapping a digital wristband or temporary guest card',
        explanation: 'Coin-operated padlocks were phased out in favour of tapping a digital wristband or guest card.',
        points: 1,
      },

      /* ── Part 2: Q16–20 Matching Features (A–F) ── */
      {
        id: 'il1-q16',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 16,
        question_type: 'mcq',
        prompt: 'Facility: Olympic-length Indoor Pool (Match letter A–F from the box)',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'E',
        explanation: 'Rooftop solar panels were just installed to heat the Indoor Pool water (E).',
        points: 1,
      },
      {
        id: 'il1-q17',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 17,
        question_type: 'mcq',
        prompt: 'Facility: Indoor Climbing Wall (Match letter A–F from the box)',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'F',
        explanation: 'The Climbing Wall runs free introductory coaching for beginners every Saturday morning (F).',
        points: 1,
      },
      {
        id: 'il1-q18',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 18,
        question_type: 'mcq',
        prompt: 'Facility: Heritage Gallery (Match letter A–F from the box)',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'C',
        explanation: 'The Heritage Gallery is completely free for full-time student card holders (C).',
        points: 1,
      },
      {
        id: 'il1-q19',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 19,
        question_type: 'mcq',
        prompt: 'Facility: Squash Courts (Match letter A–F from the box)',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'B',
        explanation: 'The Squash Courts are temporarily shut while contractors replace damaged roof skylights (B).',
        points: 1,
      },
      {
        id: 'il1-q20',
        test_id: 'mock-ielts-listening-1',
        section_index: 1,
        question_number: 20,
        question_type: 'mcq',
        prompt: 'Facility: Community Fitness Studio (Match letter A–F from the box)',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        correct_answer: 'D',
        explanation: 'Classes in the Fitness Studio can no longer be drop-in and must be booked online in advance (D).',
        points: 1,
      },

      /* ── Part 3: Q21–25 Multiple Choice (A–C) ── */
      {
        id: 'il1-q21',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 21,
        question_type: 'mcq',
        prompt: 'What unexpected factor did Maya notice contributing to cliff collapse in North Norfolk?',
        options: [
          'A. Heavy tourist foot traffic along the cliff edge',
          'B. Groundwater seeping through clay layers from behind the cliffs',
          'C. Noise vibrations from passing cargo ships',
        ],
        correct_answer: 'B. Groundwater seeping through clay layers from behind the cliffs',
        explanation: 'Maya says she didn’t anticipate how much groundwater seeping through clay weakened the cliffs.',
        points: 1,
      },
      {
        id: 'il1-q22',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 22,
        question_type: 'mcq',
        prompt: 'What did Daniel’s comparison of drone imagery and 1995 maps show about concrete sea walls?',
        options: [
          'A. They completely halted erosion along the entire coastline.',
          'B. They accelerated erosion on adjacent unprotected beaches.',
          'C. They were cheaper to build than wooden groynes.',
        ],
        correct_answer: 'B. They accelerated erosion on adjacent unprotected beaches.',
        explanation: 'Daniel notes protected sections accelerated erosion on unprotected beaches right next to them.',
        points: 1,
      },
      {
        id: 'il1-q23',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 23,
        question_type: 'mcq',
        prompt: 'Which reference does the tutor advise the students to cite regarding sediment starvation?',
        options: [
          'A. A 1995 Ordnance Survey manual',
          'B. A 2021 British Geological Survey paper',
          'C. A local county council budget report',
        ],
        correct_answer: 'B. A 2021 British Geological Survey paper',
        explanation: 'The tutor recommends citing the 2021 British Geological Survey paper on sediment starvation.',
        points: 1,
      },
      {
        id: 'il1-q24',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 24,
        question_type: 'mcq',
        prompt: 'Why does Daniel think their resident questionnaire received only 18 responses?',
        options: [
          'A. Local residents were uninterested in coastal erosion.',
          'B. The questions were written in overly technical jargon.',
          'C. They distributed forms on a rainy Tuesday morning when people were busy.',
        ],
        correct_answer:
          'C. They distributed forms on a rainy Tuesday morning when people were busy.',
        explanation: 'Daniel blames poor timing on a rainy Tuesday morning rather than lack of local interest.',
        points: 1,
      },
      {
        id: 'il1-q25',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 25,
        question_type: 'mcq',
        prompt: 'What target sample size does the tutor set when they redo the resident survey?',
        options: [
          'A. At least 30 participants',
          'B. At least 60 participants',
          'C. At least 120 participants',
        ],
        correct_answer: 'B. At least 60 participants',
        explanation: 'The tutor tells them to return on Saturday afternoon and survey at least sixty participants.',
        points: 1,
      },

      /* ── Part 3: Q26–30 Matching Decisions (A–E) ── */
      {
        id: 'il1-q26',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 26,
        question_type: 'mcq',
        prompt: 'Dissertation Component: Historical map comparison (1950–2024) (Match A–E)',
        options: ['A', 'B', 'C', 'D', 'E'],
        correct_answer: 'E',
        explanation: 'The tutor calls it rock solid and says to keep it exactly as currently drafted (E).',
        points: 1,
      },
      {
        id: 'il1-q27',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 27,
        question_type: 'mcq',
        prompt: 'Dissertation Component: Sediment grain-size laboratory tests (Match A–E)',
        options: ['A', 'B', 'C', 'D', 'E'],
        correct_answer: 'D',
        explanation: 'The tutor advises contacting the Earth Sciences department for technical support with their laser analyser (D).',
        points: 1,
      },
      {
        id: 'il1-q28',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 28,
        question_type: 'mcq',
        prompt: 'Dissertation Component: Raw tidal-gauge data tables (Match A–E)',
        options: ['A', 'B', 'C', 'D', 'E'],
        correct_answer: 'C',
        explanation: 'The 12 pages of raw numbers should be moved to an appendix at the back (C).',
        points: 1,
      },
      {
        id: 'il1-q29',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 29,
        question_type: 'mcq',
        prompt: 'Dissertation Component: Local resident survey (Match A–E)',
        options: ['A', 'B', 'C', 'D', 'E'],
        correct_answer: 'B',
        explanation: 'They must repeat the survey on Saturday afternoon with a larger sample of at least 60 participants (B).',
        points: 1,
      },
      {
        id: 'il1-q30',
        test_id: 'mock-ielts-listening-1',
        section_index: 2,
        question_number: 30,
        question_type: 'mcq',
        prompt: 'Dissertation Component: Comparison with Australian coral reefs (Match A–E)',
        options: ['A', 'B', 'C', 'D', 'E'],
        correct_answer: 'A',
        explanation: 'The tutor advises cutting the coral reef section to stay focused and within the word limit (A).',
        points: 1,
      },

      /* ── Part 4: Q31–40 Lecture Note Completion (ONE WORD ONLY) ── */
      {
        id: 'il1-q31',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 31,
        question_type: 'fill_blank',
        prompt:
          'At Epidaurus, spectators seated nearly 60 metres away can hear an actor’s ______ without microphones. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'whisper',
        explanation: 'The lecturer states visitors in the topmost row can hear "an actor’s whisper".',
        points: 1,
      },
      {
        id: 'il1-q32',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 32,
        question_type: 'fill_blank',
        prompt:
          'Older guidebooks mistakenly attributed the acoustics to breezes or theatrical ______ acting like megaphones. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'masks',
        explanation: 'Popular guidebooks credited breezes, "theatrical masks acting as megaphones", or geometric proportions.',
        points: 1,
      },
      {
        id: 'il1-q33',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 33,
        question_type: 'fill_blank',
        prompt:
          'Greek builders typically carved theatres directly into a natural ______ to support the steep seating rows. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'hillside',
        explanation: 'Greek architects almost always carved theatres into a natural hillside.',
        points: 1,
      },
      {
        id: 'il1-q34',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 34,
        question_type: 'fill_blank',
        prompt:
          'The steep seating angle prevented direct sound waves from being absorbed by lower spectators’ bodies and ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'clothing',
        explanation: 'Sound waves were not absorbed by "the clothing and bodies of audiences seated lower down."',
        points: 1,
      },
      {
        id: 'il1-q35',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 35,
        question_type: 'fill_blank',
        prompt:
          'The tiered benches at Epidaurus were built from corrugated ______ blocks. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'limestone',
        explanation: 'The stepped rows are constructed from corrugated limestone blocks.',
        points: 1,
      },
      {
        id: 'il1-q36',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 36,
        question_type: 'fill_blank',
        prompt:
          'This ribbed surface acts as a natural acoustic ______, blocking low-frequency noise such as wind and crowd murmur. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'filter',
        explanation: 'The ribbed surface acts as a natural acoustic filter.',
        points: 1,
      },
      {
        id: 'il1-q37',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 37,
        question_type: 'fill_blank',
        prompt:
          'Through an effect called virtual ______, the listener’s brain restores missing bass tones from remaining harmonics. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'pitch',
        explanation: 'The lecturer identifies this perceptual phenomenon as "virtual pitch".',
        points: 1,
      },
      {
        id: 'il1-q38',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 38,
        question_type: 'fill_blank',
        prompt:
          'Later Roman amphitheatres were freestanding structures built on flat ground with concrete arches and ______. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'vaults',
        explanation: 'Roman amphitheatres were built using "concrete arches and vaults".',
        points: 1,
      },
      {
        id: 'il1-q39',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 39,
        question_type: 'fill_blank',
        prompt:
          'High walls in oval Roman arenas created prolonged ______ that made spoken drama harder to understand. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'echoes',
        explanation: 'Their oval geometry and high surrounding walls introduced prolonged echoes.',
        points: 1,
      },
      {
        id: 'il1-q40',
        test_id: 'mock-ielts-listening-1',
        section_index: 3,
        question_number: 40,
        question_type: 'fill_blank',
        prompt:
          'Contemporary outdoor pavilions often use stepped ______ canopies inspired by classical theatres to project music clearly. (ONE WORD ONLY)',
        options: [],
        correct_answer: 'timber',
        explanation: 'Modern outdoor pavilions incorporate "stepped timber canopies and angled baffles".',
        points: 1,
      },
    ],
  },
];
