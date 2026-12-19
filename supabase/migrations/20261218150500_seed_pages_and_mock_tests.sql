/*
# Seed editable pages (About, Contact, Legal) and IELTS / PTE practice mock tests

1. Plain-English summary
- Populates editable pages in `pages_content`: About Us, Contact Us, Privacy Policy,
  Terms & Conditions, Cookie Policy, AI Practice Disclaimer, and Study Guidance Disclaimer.
  All legal drafts are clearly labelled as editable drafts for review before publication.
- Enriches existing sample destinations with structured guidance sections (education system,
  admission requirements, application process, student guidance, FAQs) while clearly marking
  them as sample content.
- Seeds realistic IELTS and PTE practice mock tests with sections, passages, questions,
  explanations, and answer keys so students can take full timed practice tests immediately.
*/

-- ─────────────────── 1. Editable Pages & Legal Drafts ───────────────────

INSERT INTO pages_content (slug, page_type, title, subtitle, seo_title, seo_description, content, is_published, is_sample) VALUES
('about', 'page', 'About PENTA Foreign Education', 'Honest, student-first guidance for international education.',
 'About PENTA Foreign Education',
 'Learn about PENTA Foreign Education, our mission, vision, values, and student-centred approach to studying abroad.',
 '{
   "introduction": "PENTA Foreign Education is an international education consultancy dedicated to helping Pakistani students and families navigate studying abroad with clarity, honesty and personal care.",
   "mission": "To provide clear, accurate and student-focused guidance on international study destinations, universities, courses, scholarships and application preparation.",
   "vision": "To be a trusted partner for students and parents seeking transparent, reliable advice on building an international academic future.",
   "values": [
     { "title": "Honesty & Transparency", "description": "We share realistic options and clear explanations — never guarantees of admission, scholarships or visas." },
     { "title": "Student-First Advice", "description": "Every recommendation is shaped around the student''s academic background, budget and career goals." },
     { "title": "Thorough Preparation", "description": "We help students prepare complete, well-organised applications and understand every step ahead." },
     { "title": "Accessible Support", "description": "From early exploration and free IELTS/PTE practice to pre-departure guidance, we remain approachable." }
   ],
   "approach": [
     "We begin by listening carefully to the student and their family — understanding academic background, interests, preferred destinations and budget.",
     "We help students compare suitable destinations, universities and courses using verified, official information.",
     "We guide students through application checklists, scholarship research, visa documentation and pre-departure preparation while reminding them that final decisions always rest with universities and official authorities."
   ],
   "team": [],
   "note": "Editable content — update with PENTA''s verified company profile and team details in the Admin Dashboard."
 }'::jsonb, true, true),

('contact', 'page', 'Contact PENTA Foreign Education', 'Speak with our consultants for personal study-abroad guidance.',
 'Contact Us — PENTA Foreign Education',
 'Get in touch with PENTA Foreign Education via WhatsApp or enquiry form for personalised international study guidance.',
 '{
   "introduction": "Whether you are just starting to explore study destinations or preparing your university application, our consultants are here to answer your questions clearly and honestly.",
   "whatsapp_heading": "Fastest Way to Reach Us: WhatsApp Consultation",
   "whatsapp_description": "Start a direct conversation with a PENTA consultant on WhatsApp. Share your preferred country, study level or question and we will guide you through your next steps.",
   "form_heading": "Send Us an Enquiry",
   "form_description": "Prefer to write to us? Fill in the form below and our team will respond using the contact details you provide.",
   "guidance_note": "Please verify all official deadlines and admission rules directly with universities. PENTA provides guidance and support; admission and visa decisions rest with the respective institutions and authorities."
 }'::jsonb, true, true),

('privacy-policy', 'legal', 'Privacy Policy', 'Draft policy — please review with legal counsel before publishing.',
 'Privacy Policy — PENTA Foreign Education',
 'Read how PENTA Foreign Education handles personal information, student accounts and enquiry details.',
 '{
   "draft_notice": "DRAFT LEGAL CONTENT: This page is a starting template prepared for PENTA Foreign Education. Please review and customise it in the Admin Dashboard before relying on it as a final legal document.",
   "last_reviewed": "Draft — pending administrator review",
   "sections": [
     { "heading": "1. Information We Collect", "body": "When you submit an enquiry, contact us via WhatsApp, or optionally create a Student Corner account, we may collect details you choose to provide such as your name, email address, phone number, study preferences and practice test results. Guest mock-test attempts do not require registration." },
     { "heading": "2. How We Use Information", "body": "We use the information you provide to respond to your study-abroad enquiries, save your optional practice test history, improve our website and provide educational guidance." },
     { "heading": "3. AI Practice Tools", "body": "Text or audio responses submitted in the AI Student Corner (Writing Practice, Speaking Practice, or AI Study Abroad Assistant) are processed server-side to generate automated educational feedback. Please do not enter sensitive personal, financial or passport information into AI practice tools." },
     { "heading": "4. Cookies and Essential Storage", "body": "We use essential cookies for secure session handling when administrators or students sign in. Please see our Cookie Policy for details." },
     { "heading": "5. Data Security & Retention", "body": "We apply reasonable technical safeguards to protect stored information. You may contact PENTA to request correction or deletion of your enquiry or optional student account data." },
     { "heading": "6. Contact Us", "body": "For privacy questions or data requests, please reach out through our Contact Us page." }
   ]
 }'::jsonb, true, true),

('terms', 'legal', 'Terms and Conditions', 'Draft terms — please review with legal counsel before publishing.',
 'Terms and Conditions — PENTA Foreign Education',
 'Terms and conditions governing use of the PENTA Foreign Education website and AI Student Corner.',
 '{
   "draft_notice": "DRAFT LEGAL CONTENT: This page is a starting template prepared for PENTA Foreign Education. Please review and customise it in the Admin Dashboard before relying on it as a final legal document.",
   "last_reviewed": "Draft — pending administrator review",
   "sections": [
     { "heading": "1. Acceptance of Terms", "body": "By accessing or using the PENTA Foreign Education website, you agree to these Terms and Conditions and our accompanying disclaimers." },
     { "heading": "2. Informational Purpose", "body": "Information about destinations, universities, courses and scholarships is provided for general educational guidance. Requirements, tuition fees and deadlines change regularly and must always be verified on official university or government websites." },
     { "heading": "3. No Guarantee of Outcomes", "body": "PENTA provides education consultancy and application guidance. We do not guarantee university admission, scholarship awards, visa approvals or examination scores." },
     { "heading": "4. No Implied University Partnerships", "body": "Listing a university or scholarship on this website is for informational purposes only and does not imply an official agency agreement or partnership unless explicitly stated." },
     { "heading": "5. Acceptable Use", "body": "You agree not to misuse the website, attempt unauthorised access to administrative areas, or abuse AI practice tools." },
     { "heading": "6. Updates to These Terms", "body": "PENTA may update these terms from time to time by publishing a revised version on this page." }
   ]
 }'::jsonb, true, true),

('cookie-policy', 'legal', 'Cookie Policy', 'Draft cookie policy — please review before publishing.',
 'Cookie Policy — PENTA Foreign Education',
 'Information about essential cookies used on the PENTA Foreign Education website.',
 '{
   "draft_notice": "DRAFT LEGAL CONTENT: This page is a starting template prepared for PENTA Foreign Education. Please review and update it in the Admin Dashboard if you add analytics or marketing tools.",
   "last_reviewed": "Draft — pending administrator review",
   "sections": [
     { "heading": "1. What Are Cookies?", "body": "Cookies are small text files stored in your browser to keep websites functioning reliably and securely." },
     { "heading": "2. Essential Cookies We Use", "body": "We use strictly necessary HttpOnly session cookies to authenticate signed-in administrators and optional Student Corner accounts, and local browser preferences to preserve your active practice test state." },
     { "heading": "3. Managing Cookies", "body": "You can clear or block cookies through your browser settings at any time. Blocking essential cookies may prevent signing in to student or administrator accounts, though public pages and guest mock tests remain usable." }
   ]
 }'::jsonb, true, true),

('ai-disclaimer', 'legal', 'AI Practice Disclaimer', 'Important notice regarding AI-generated scores and study guidance.',
 'AI Practice Disclaimer — PENTA Foreign Education',
 'Read the AI Practice Disclaimer for IELTS/PTE practice scores, writing/speaking feedback and the AI Study Abroad Assistant.',
 '{
   "draft_notice": "IMPORTANT NOTICE: Editable disclaimer — review and maintain in the Admin Dashboard.",
   "last_reviewed": "Active practice notice",
   "sections": [
     { "heading": "1. Practice Estimates Only — Not Official Exam Scores", "body": "All IELTS and PTE mock test scores, band estimates, writing evaluations and speaking assessments generated in PENTA''s AI Student Corner are unofficial practice estimates only. They are not official IELTS (British Council / IDP / Cambridge) or Pearson PTE Academic scores, and PENTA is not affiliated with official test bodies." },
     { "heading": "2. Automated AI Feedback Limitations", "body": "AI writing and speaking feedback can help highlight grammar, vocabulary, structure and fluency patterns, but automated scoring cannot fully replicate human examiners or official acoustic pronunciation grading. Microphone recording quality, background noise and accent variations may affect automated speech transcription." },
     { "heading": "3. AI Study Abroad Assistant Limitations", "body": "The AI Study Abroad Assistant provides general information based on PENTA''s website content. AI responses may be incomplete or out of date. Always verify admission requirements, scholarship deadlines and visa rules with official university or embassy sources and consult a human PENTA counsellor before making decisions." }
   ]
 }'::jsonb, true, false),

('study-guidance-disclaimer', 'legal', 'Study Guidance Disclaimer', 'Important notice regarding admissions, scholarships and visa decisions.',
 'Study Guidance Disclaimer — PENTA Foreign Education',
 'Understand the scope of PENTA Foreign Education consultancy guidance for admissions, scholarships and student visas.',
 '{
   "draft_notice": "IMPORTANT NOTICE: Editable disclaimer — review and maintain in the Admin Dashboard.",
   "last_reviewed": "Active guidance notice",
   "sections": [
     { "heading": "1. Advisory Role Only", "body": "PENTA Foreign Education provides independent counselling, information and application guidance to help students prepare for international study. We do not make admission, scholarship or immigration decisions." },
     { "heading": "2. University Admissions & Scholarships", "body": "All admission offers, entry criteria, tuition fees and scholarship awards are determined solely by the respective universities and scholarship bodies. Sample listings on this website must be confirmed against official institutional pages." },
     { "heading": "3. Student Visa Decisions", "body": "Student visa eligibility, documentation rules, processing times and outcomes are determined strictly by the relevant embassy, high commission or immigration authority. PENTA is not a government agency and cannot guarantee visa outcomes." },
     { "heading": "4. Student Responsibility", "body": "Students and parents are responsible for verifying the accuracy and authenticity of all submitted documents and meeting official application and visa deadlines." }
   ]
 }'::jsonb, true, false)
ON CONFLICT (slug) DO NOTHING;

-- ─────────────────── 2. Enrich sample destinations with full country guide fields ───────────────────

UPDATE destinations
SET content = content || '{
  "education_system": "UK higher education typically features three-year undergraduate bachelor''s degrees (four years in Scotland) and intensive one-year taught master''s degrees, alongside research programmes (MPhil/PhD).",
  "admission_requirements": [
    "Academic transcripts and certificates relevant to the chosen level (e.g. A-Levels, Intermediate/HSSC, or Bachelor''s degree)",
    "Proof of English language proficiency (such as IELTS or PTE Academic, depending on university policy)",
    "Statement of Purpose (SOP) and academic/professional references",
    "Valid passport and programme-specific portfolio or interview where required"
  ],
  "application_process": [
    "Shortlist suitable UK universities and courses based on academic profile and budget",
    "Prepare transcripts, English test results, personal statement and references",
    "Submit applications via UCAS (for most undergraduate degrees) or directly to universities (for postgraduate degrees)",
    "Receive offer letter, meet any conditions and obtain your Confirmation of Acceptance for Studies (CAS)",
    "Apply for the UK Student visa and prepare for departure"
  ],
  "student_guidance": "Start researching intakes (typically September and January) at least 6 to 9 months ahead so you have time for English testing, scholarship applications and visa documentation.",
  "faqs": [
    { "q": "How long is a master''s degree in the UK?", "a": "Most full-time taught master''s degrees in the UK take one academic year (12 months), though some programmes include an optional placement year." },
    { "q": "Can Pakistani students apply with Intermediate (HSSC)?", "a": "Entry paths vary by university; many students enter via a Foundation Year or International Year One, while A-Level or IB students often apply directly to Year 1." }
  ]
}'::jsonb
WHERE slug = 'united-kingdom' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "The US system offers four-year undergraduate bachelor''s degrees with flexible major/minor selection, two-year associate degrees at community colleges, and one-to-two-year graduate master''s and doctoral programmes.",
  "admission_requirements": [
    "Official high school or university transcripts (with credential evaluation if requested)",
    "English proficiency scores (IELTS, TOEFL, PTE or Duolingo where accepted)",
    "Standardised tests such as SAT/ACT or GRE/GMAT where required by the institution",
    "Personal essays, letters of recommendation and financial documentation for I-20 issuance"
  ],
  "application_process": [
    "Explore accredited US institutions matching academic goals and financial plan",
    "Check test requirements and application deadlines (Early Action/Decision or Regular)",
    "Submit applications through Common App or university portals",
    "Review admission offers and financial aid packages, then request Form I-20",
    "Complete DS-160, pay SEVIS fee and attend the US F-1 student visa interview"
  ],
  "student_guidance": "US deadlines — especially for scholarship consideration — often close 8 to 12 months before the Fall intake. Plan early for essays and standardised tests.",
  "faqs": [
    { "q": "Are SAT or GRE scores always mandatory?", "a": "Many US universities now have test-optional policies, though requirements differ by university and department. Always verify directly with the target institution." }
  ]
}'::jsonb
WHERE slug = 'united-states' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "Canada provides university degrees (typically 3–4 year bachelor''s and 1–2 year master''s) as well as career-focused college diplomas and postgraduate certificates.",
  "admission_requirements": [
    "Recognised academic transcripts and graduation certificates",
    "English or French language proficiency test results meeting institutional minimums",
    "Statement of Purpose, CV (for postgraduate) and references where requested",
    "Proof of financial support and Provincial Attestation Letter (PAL) where applicable"
  ],
  "application_process": [
    "Choose a Designated Learning Institution (DLI) and eligible programme",
    "Prepare academic documents and English language test scores",
    "Submit application before intake deadlines (Fall, Winter or Summer)",
    "Accept Letter of Acceptance (LOA) and fulfil tuition deposit and PAL steps",
    "Submit Canadian Study Permit application with complete documentation"
  ],
  "student_guidance": "Immigration and study permit rules in Canada update periodically; verify current IRCC guidelines alongside university admission requirements before applying.",
  "faqs": [
    { "q": "What is a Designated Learning Institution (DLI)?", "a": "A DLI is a school approved by a provincial or territorial government in Canada to host international students. You need an acceptance letter from a DLI to apply for a study permit." }
  ]
}'::jsonb
WHERE slug = 'canada' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "Australia''s Australian Qualifications Framework (AQF) covers vocational diplomas, 3–4 year bachelor''s degrees, 1.5–2 year master''s degrees and research doctorates.",
  "admission_requirements": [
    "Verified academic transcripts and completion certificates",
    "Accepted English proficiency score (IELTS, PTE Academic or equivalent)",
    "Genuine Student (GS) statement explaining study plans and career relevance",
    "Overseas Student Health Cover (OSHC) and Confirmation of Enrolment (CoE)"
  ],
  "application_process": [
    "Identify CRICOS-registered Australian universities and courses",
    "Submit admission application with transcripts and English score",
    "Complete university Genuine Student assessment and financial checks",
    "Accept offer, arrange OSHC and receive Confirmation of Enrolment (CoE)",
    "Lodge Subclass 500 Student visa application"
  ],
  "student_guidance": "Australia''s main intakes are February and July, with some universities offering a third trimester. Prepare authentic financial and Genuine Student documentation early.",
  "faqs": [
    { "q": "What is OSHC?", "a": "Overseas Student Health Cover (OSHC) is mandatory health insurance required for international students for the duration of their Australian student visa." }
  ]
}'::jsonb
WHERE slug = 'australia' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "Most European universities follow the Bologna Process (3-year Bachelor''s, 2-year Master''s and Doctoral degrees using ECTS credits), making qualifications easy to compare across Europe.",
  "admission_requirements": [
    "Secondary school or university transcripts meeting local equivalence standards",
    "English proficiency (for English-taught degrees) or local language certificate",
    "Motivation letter, CV and academic references",
    "Country-specific visa and proof-of-funds documentation"
  ],
  "application_process": [
    "Shortlist European countries and English-taught programmes matching your budget",
    "Verify national application portals and degree recognition requirements",
    "Submit applications ahead of national deadlines (often winter/spring for autumn intake)",
    "Obtain admission letter and arrange housing/health insurance",
    "Apply for the national long-stay student visa"
  ],
  "student_guidance": "Tuition fees, living costs and language requirements vary widely across European countries — compare total cost of living alongside tuition.",
  "faqs": [
    { "q": "Can I study in English in Europe?", "a": "Yes. Thousands of bachelor''s and especially master''s programmes across Europe are taught fully in English, though learning basic local language helps with daily life." }
  ]
}'::jsonb
WHERE slug = 'europe' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "Germany offers research universities (Universitäten) and universities of applied sciences (Fachhochschulen / HAW) with strong links to industry, engineering and technology.",
  "admission_requirements": [
    "Recognised higher education entrance qualification (e.g. Studienkolleg/A-Levels/university year for bachelor''s, or relevant bachelor''s for master''s)",
    "English proficiency (IELTS/TOEFL) for English-taught courses or German proficiency (TestDaF/DSH) for German-taught courses",
    "Blocked account (Sperrkonto) or approved financial proof for visa stage",
    "APS / document verification where applicable for the applicant''s country"
  ],
  "application_process": [
    "Check degree recognition (Anabin / DAAD database) and course language",
    "Prepare transcripts, language scores and motivation letter",
    "Apply via uni-assist or directly through university portals",
    "Receive admission letter and set up blocked account and health insurance",
    "Book German national student visa appointment well in advance"
  ],
  "student_guidance": "Public universities in most German states charge no tuition fees (only a modest semester contribution), though competition is high and visa appointment wait times require early planning.",
  "faqs": [
    { "q": "Are public universities in Germany really tuition-free?", "a": "Most public universities in Germany do not charge regular tuition fees for consecutive programmes, though students pay a semester fee and some states or specialised programmes charge tuition. Always verify on the university''s official site." }
  ]
}'::jsonb
WHERE slug = 'germany' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "New Zealand has eight public universities, plus institutes of technology and polytechnics, offering internationally recognised bachelor''s, postgraduate diploma, master''s and doctoral degrees.",
  "admission_requirements": [
    "Academic transcripts and completion certificates",
    "English proficiency (IELTS, PTE Academic or approved equivalent)",
    "Statement of Purpose and CV where required",
    "Evidence of funds, medical/police clearance where applicable"
  ],
  "application_process": [
    "Select an NZQA-approved university and course",
    "Submit application with academic and English documents",
    "Receive Offer of Place and arrange tuition/insurance as instructed",
    "Apply for the New Zealand Fee Paying Student Visa"
  ],
  "student_guidance": "New Zealand''s academic year mainly begins in February, with a second major intake in July.",
  "faqs": [
    { "q": "How many public universities are in New Zealand?", "a": "New Zealand has eight state-funded universities across the North and South Islands, offering a broad mix of academic and applied disciplines." }
  ]
}'::jsonb
WHERE slug = 'new-zealand' AND NOT (content ? 'education_system');

UPDATE destinations
SET content = content || '{
  "education_system": "Countries such as Ireland, Malaysia, Türkiye, Italy, Hungary and the UAE offer internationally oriented degrees taught in English across a wide range of tuition budgets.",
  "admission_requirements": [
    "Recognised academic transcripts and certificates",
    "English language test or medium-of-instruction proof where accepted",
    "Valid passport and programme-specific application materials"
  ],
  "application_process": [
    "Discuss your preferred budget, field and career goals with a PENTA consultant",
    "Compare accredited institutions and degree recognition",
    "Prepare and submit applications with verified documentation",
    "Complete visa and pre-departure steps for your chosen country"
  ],
  "student_guidance": "Alternative destinations can offer excellent academic value and lower living costs while still providing English-taught international degrees.",
  "faqs": [
    { "q": "How do I know if a degree from another country is recognised?", "a": "Always check accreditation with the host country''s higher education regulator and Pakistan''s Higher Education Commission (HEC) equivalence guidance." }
  ]
}'::jsonb
WHERE slug = 'other-destinations' AND NOT (content ? 'education_system');

-- ─────────────────── 3. Seed IELTS & PTE Practice Mock Tests ───────────────────

INSERT INTO mock_tests (slug, exam_type, category, title, description, instructions, duration_minutes, difficulty, sections, is_published, is_sample, sort_order) VALUES
(
  'ielts-academic-reading-practice-1',
  'IELTS',
  'Reading',
  'IELTS Academic Reading — Practice Test 1',
  'Two academic reading passages with True/False/Not Given, multiple-choice and short fill-in-the-blank questions designed to build exam pacing and accuracy.',
  'Read each passage carefully and answer all 10 questions within 20 minutes. For Fill in the Blank questions, use exact words from the passage. Note: This is an unofficial PENTA practice test providing an estimated band score only.',
  20,
  'Intermediate',
  '[
    {
      "title": "Passage 1: Urban Microclimates and Green Architecture",
      "subtitle": "Questions 1–5",
      "passage": "Rapid urbanisation over the past century has transformed the physical surfaces of major cities. Concrete roads, dark asphalt rooftops, and dense glass towers absorb solar radiation throughout the day and release it slowly at night, creating what climatologists term the Urban Heat Island (UHI) effect. In densely built metropolitan areas, nighttime temperatures can remain three to five degrees Celsius higher than in surrounding rural farmland.\n\nArchitects and city planners are increasingly turning to biophilic design to counter this warming trend. Green roofs—layered with waterproof membranes, soil substrates, and drought-tolerant vegetation—cool buildings through evapotranspiration while capturing up to sixty percent of seasonal stormwater runoff. In Singapore and Stuttgart, municipal regulations now require large commercial developments to integrate vertical gardens or vegetated rooftops. Although initial construction costs are roughly fifteen percent higher than conventional roofing, long-term studies indicate that green roofs double the lifespan of underlying roofing materials by shielding them from ultraviolet radiation and extreme thermal expansion."
    },
    {
      "title": "Passage 2: The Evolution of Distance Higher Education",
      "subtitle": "Questions 6–10",
      "passage": "Distance learning is often assumed to be an invention of the internet era, yet structured correspondence education began in the nineteenth century alongside reliable national postal systems. In 1858, the University of London became the first university to offer external degrees to students studying independently anywhere in the world, provided they passed the same rigorous examinations as campus-based candidates.\n\nToday, digital learning platforms combine asynchronous video lectures with live seminars, peer feedback, and automated assessment tools. Research published by international higher education consortia suggests that blended learning—combining face-to-face mentoring with online resources—consistently produces higher completion rates than purely self-paced massive open online courses (MOOCs). Educators emphasise that technology expands access, particularly for working adults and students in remote regions, but meaningful human mentorship remains the strongest predictor of student persistence."
    }
  ]'::jsonb,
  true, true, 1
),
(
  'ielts-listening-comprehension-practice-1',
  'IELTS',
  'Listening',
  'IELTS Listening & Audio Script Comprehension — Practice Test 1',
  'Simulated IELTS Listening sections featuring campus orientation and academic tutorial scripts with built-in browser audio playback (read-aloud) and comprehension questions.',
  'Use the Play Audio button in each section (or read the transcript if your device has no audio) and answer all 8 questions within 15 minutes. Practice band scores are estimates only.',
  15,
  'Intermediate',
  '[
    {
      "title": "Section 1: University Library Orientation",
      "subtitle": "Questions 1–4 — Campus Dialogue",
      "audio_script": "Librarian: Welcome to the Northfield University Main Library orientation. My name is Claire, and I am here to help new international students register their library cards. First, remember that undergraduate students may borrow up to twelve books at a time for three weeks, whereas postgraduate students may borrow up to twenty books for four weeks. Group study rooms on the third floor must be booked online at least twenty-four hours in advance. Our twenty-four-hour quiet reading zone is located in the East Wing, and the Printing and Binding Helpdesk opens at eight thirty in the morning from Monday to Friday. If you return an item late, there is a small daily reminder charge of fifty pence per book, though you can renew items online twice as long as nobody else has reserved them.",
      "passage": "Listen carefully to the campus library orientation recording using the audio player above before answering Questions 1–4."
    },
    {
      "title": "Section 2: Academic Seminar on Renewable Microgrids",
      "subtitle": "Questions 5–8 — Academic Monologue",
      "audio_script": "Lecturer: Good afternoon, everyone. In today''s engineering tutorial, we are examining community solar microgrids in mountainous regions. Unlike national transmission grids, which lose significant electricity over long distances and require costly high-voltage towers, a local microgrid generates and distributes power close to where families live. A pilot project installed in forty highland villages reduced diesel generator consumption by seventy percent within its first year. However, the main technical challenge is not solar panel efficiency—it is affordable battery storage during consecutive cloudy winter days. Researchers are currently testing hybrid systems that combine lithium-iron batteries with small run-of-river hydro turbines to maintain steady supply year-round.",
      "passage": "Listen carefully to the academic tutorial recording using the audio player above before answering Questions 5–8."
    }
  ]'::jsonb,
  true, true, 2
),
(
  'pte-academic-reading-language-practice-1',
  'PTE',
  'Reading & Language',
  'PTE Academic Reading & Grammar — Practice Test 1',
  'PTE-style single-choice reading, vocabulary in context, academic collocations and grammar accuracy tasks scored on the 10–90 practice estimate scale.',
  'Complete all 10 PTE Academic practice questions within 18 minutes. Select the single best answer or fill in the exact academic word required. Scores are PENTA practice estimates (10–90 scale) and not official Pearson PTE scores.',
  18,
  'Intermediate',
  '[
    {
      "title": "Part 1: Reading Comprehension & Inference",
      "subtitle": "Questions 1–5",
      "passage": "Marine biologists studying coral reef recovery in the Indo-Pacific have discovered that acoustic landscapes play a surprising role in guiding juvenile fish back to damaged reefs. Healthy reefs emit a rich chorus of snapping shrimp and fish vocalisations that can be detected several kilometres away. When bleaching degrades a reef, it falls largely silent, discouraging young fish larvae from settling there. In controlled field trials, scientists placed underwater loudspeakers playing recordings of healthy reef sounds near degraded patches. Within six weeks, fish settlement doubled compared with silent control sites, accelerating algae removal and creating cleaner surfaces for new coral polyps to attach."
    },
    {
      "title": "Part 2: Academic Vocabulary, Collocations & Grammar",
      "subtitle": "Questions 6–10",
      "passage": "Complete each academic sentence below by selecting the most accurate word or grammatical structure, reflecting PTE Academic Reading & Writing: Fill in the Blanks skills."
    }
  ]'::jsonb,
  true, true, 3
),
(
  'pte-academic-listening-summary-practice-1',
  'PTE',
  'Listening',
  'PTE Academic Listening & Highlight Correct Summary — Practice Test 1',
  'PTE-style listening comprehension using built-in speech playback covering Highlight Correct Summary, Multiple Choice and Select Missing Word tasks.',
  'Play the lecture audio in each part and answer all 6 questions within 12 minutes. Scores are PENTA practice estimates (10–90 scale) only.',
  12,
  'Upper-Intermediate',
  '[
    {
      "title": "Part 1: Lecture on Sleep and Memory Consolidation",
      "subtitle": "Questions 1–3",
      "audio_script": "Neuroscientist: Many university students pull all-night study sessions before major examinations, believing extra waking hours will boost recall. Yet cognitive neuroscience demonstrates the opposite. During deep slow-wave sleep, the hippocampus replays newly learned facts and gradually transfers them to the neocortex for long-term storage. Equally important is REM sleep, which strengthens creative problem-solving by connecting new ideas with existing knowledge. Students who sleep seven to eight hours after studying outperform sleep-deprived peers on both factual recall and analytical reasoning tests by up to twenty-five percent.",
      "passage": "Use the audio player above to listen to the short university lecture, then answer Questions 1–3."
    },
    {
      "title": "Part 2: Economics Briefing on Remote Work Trends",
      "subtitle": "Questions 4–6",
      "audio_script": "Economist: Over the past five years, hybrid work arrangements have reshaped commercial real estate and commuter spending across major global cities. While downtown retail districts experienced lower mid-week foot traffic, suburban cafes, co-working spaces, and regional towns saw notable economic growth. Employers report that hybrid schedules widen their talent pool across borders, though managers must invest intentionally in structured onboarding so early-career graduates still receive informal coaching from experienced colleagues.",
      "passage": "Use the audio player above to listen to the economics briefing, then answer Questions 4–6."
    }
  ]'::jsonb,
  true, true, 4
)
ON CONFLICT (slug) DO NOTHING;

-- Questions for IELTS Academic Reading Practice Test 1
INSERT INTO mock_test_questions (test_id, section_index, question_number, question_type, prompt, options, correct_answer, explanation, points)
SELECT t.id, q.section_index, q.question_number, q.question_type, q.prompt, q.options::jsonb, q.correct_answer, q.explanation, 1
FROM mock_tests t
CROSS JOIN (VALUES
  (0, 1, 'true_false_ng', 'Urban Heat Island effects can cause city nighttime temperatures to be 3°C to 5°C warmer than nearby rural areas.', '["TRUE","FALSE","NOT GIVEN"]', 'TRUE', 'Passage 1 explicitly states that nighttime temperatures can remain three to five degrees Celsius higher than in surrounding rural farmland.'),
  (0, 2, 'true_false_ng', 'Green roofs are cheaper to construct initially than conventional roofs.', '["TRUE","FALSE","NOT GIVEN"]', 'FALSE', 'Passage 1 states that initial construction costs are roughly fifteen percent higher than conventional roofing.'),
  (0, 3, 'true_false_ng', 'Singapore provides direct cash subsidies to every homeowner who installs a green roof.', '["TRUE","FALSE","NOT GIVEN"]', 'NOT GIVEN', 'Passage 1 mentions municipal regulations for large commercial developments in Singapore and Stuttgart, but says nothing about cash subsidies for individual homeowners.'),
  (0, 4, 'mcq', 'According to Passage 1, how do green roofs extend the lifespan of underlying roofing materials?', '["By replacing concrete with glass","By shielding them from UV radiation and extreme thermal expansion","By eliminating the need for waterproof membranes","By doubling stormwater volume"]', 'By shielding them from UV radiation and extreme thermal expansion', 'The final sentence explains that green roofs double roofing lifespan by shielding materials from UV radiation and extreme thermal expansion.'),
  (0, 5, 'fill_blank', 'Green roofs can capture up to ______ percent of seasonal stormwater runoff. (Write one word or number)', '[]', 'sixty', 'Passage 1 states: "capturing up to sixty percent of seasonal stormwater runoff." (60 is also accepted in grading.)'),
  (1, 6, 'mcq', 'What enabled structured correspondence education to begin in the nineteenth century?', '["Invention of radio broadcasting","Reliable national postal systems","Early university television networks","Free international flights"]', 'Reliable national postal systems', 'Passage 2 notes that structured correspondence education began alongside reliable national postal systems.'),
  (1, 7, 'true_false_ng', 'In 1858, University of London external students sat easier examinations than campus students.', '["TRUE","FALSE","NOT GIVEN"]', 'FALSE', 'Passage 2 states they had to pass "the same rigorous examinations as campus-based candidates."'),
  (1, 8, 'mcq', 'Which learning format consistently achieved higher completion rates according to international consortia research?', '["Purely self-paced MOOCs","Postal-only study","Blended learning combining mentoring and online resources","Unstructured social media groups"]', 'Blended learning combining mentoring and online resources', 'Passage 2 reports that blended learning consistently produces higher completion rates than purely self-paced MOOCs.'),
  (1, 9, 'true_false_ng', 'All universities worldwide now require students to complete at least one online module.', '["TRUE","FALSE","NOT GIVEN"]', 'NOT GIVEN', 'Passage 2 makes no claim that all universities mandate online modules.'),
  (1, 10, 'fill_blank', 'Educators say meaningful human ______ remains the strongest predictor of student persistence. (One word from passage)', '[]', 'mentorship', 'The final sentence concludes that "meaningful human mentorship remains the strongest predictor of student persistence."')
) AS q(section_index, question_number, question_type, prompt, options, correct_answer, explanation)
WHERE t.slug = 'ielts-academic-reading-practice-1'
ON CONFLICT (test_id, question_number) DO NOTHING;

-- Questions for IELTS Listening Practice Test 1
INSERT INTO mock_test_questions (test_id, section_index, question_number, question_type, prompt, options, correct_answer, explanation, points)
SELECT t.id, q.section_index, q.question_number, q.question_type, q.prompt, q.options::jsonb, q.correct_answer, q.explanation, 1
FROM mock_tests t
CROSS JOIN (VALUES
  (0, 1, 'mcq', 'How many books can a postgraduate student borrow at one time?', '["12 books for 3 weeks","20 books for 4 weeks","24 books for 2 weeks","15 books for 4 weeks"]', '20 books for 4 weeks', 'Claire explains that postgraduate students may borrow up to twenty books for four weeks.'),
  (0, 2, 'mcq', 'How far in advance must third-floor group study rooms be booked online?', '["At least 2 hours","At least 12 hours","At least 24 hours","At least 48 hours"]', 'At least 24 hours', 'The librarian states group study rooms must be booked online at least twenty-four hours in advance.'),
  (0, 3, 'fill_blank', 'Where is the 24-hour quiet reading zone located? The ______ Wing. (One word)', '[]', 'East', 'The recording states: "Our twenty-four-hour quiet reading zone is located in the East Wing."'),
  (0, 4, 'mcq', 'How many times can a student renew a book online if nobody else has reserved it?', '["Once","Twice","Three times","Unlimited times"]', 'Twice', 'Claire mentions students can renew items online twice provided nobody else has reserved them.'),
  (1, 5, 'mcq', 'By how much did the highland pilot microgrid project reduce diesel generator consumption in its first year?', '["By 40 percent","By 50 percent","By 70 percent","By 90 percent"]', 'By 70 percent', 'The lecturer states diesel generator consumption fell by seventy percent within the first year.'),
  (1, 6, 'mcq', 'What does the lecturer identify as the main technical challenge for solar microgrids in mountainous areas?', '["Solar panel efficiency","Lack of roof space","Affordable battery storage during consecutive cloudy winter days","High-voltage tower construction"]', 'Affordable battery storage during consecutive cloudy winter days', 'The lecturer explicitly says the main technical challenge is affordable battery storage during consecutive cloudy winter days.'),
  (1, 7, 'mcq', 'Which two technologies are combined in the hybrid systems currently being tested?', '["Wind turbines and coal generators","Lithium-iron batteries and small run-of-river hydro turbines","Nuclear micro-reactors and solar panels","Diesel generators and tidal barriers"]', 'Lithium-iron batteries and small run-of-river hydro turbines', 'Researchers are testing hybrid systems combining lithium-iron batteries with small run-of-river hydro turbines.'),
  (1, 8, 'fill_blank', 'The pilot project was installed in ______ highland villages. (Write the number or word)', '[]', 'forty', 'The lecturer says the pilot project was installed in forty highland villages.')
) AS q(section_index, question_number, question_type, prompt, options, correct_answer, explanation)
WHERE t.slug = 'ielts-listening-comprehension-practice-1'
ON CONFLICT (test_id, question_number) DO NOTHING;

-- Questions for PTE Academic Reading & Language Practice Test 1
INSERT INTO mock_test_questions (test_id, section_index, question_number, question_type, prompt, options, correct_answer, explanation, points)
SELECT t.id, q.section_index, q.question_number, q.question_type, q.prompt, q.options::jsonb, q.correct_answer, q.explanation, 1
FROM mock_tests t
CROSS JOIN (VALUES
  (0, 1, 'mcq', 'What is the main finding of the Indo-Pacific coral reef study?', '["Juvenile fish prefer completely silent reefs","Playing healthy reef sounds increases juvenile fish settlement on degraded reefs","Snapping shrimp destroy coral polyps","Underwater speakers stop ocean warming"]', 'Playing healthy reef sounds increases juvenile fish settlement on degraded reefs', 'Playing recordings of healthy reef sounds doubled fish settlement compared with silent control sites.'),
  (0, 2, 'mcq', 'Why do bleached reefs fail to attract young fish larvae?', '["They become too noisy","They lose their natural acoustic signals and become mostly silent","They have no water current","They attract too many predators"]', 'They lose their natural acoustic signals and become mostly silent', 'The passage states that when bleaching degrades a reef, it falls largely silent, discouraging fish larvae from settling.'),
  (0, 3, 'mcq', 'How did increased fish settlement directly help new coral polyps?', '["By raising water temperature","By accelerating algae removal and creating cleaner surfaces","By producing loudspeaker vibrations","By blocking sunlight from reaching the reef"]', 'By accelerating algae removal and creating cleaner surfaces', 'The final sentence explains that higher fish settlement accelerated algae removal and created cleaner surfaces for coral polyps.'),
  (0, 4, 'mcq', 'How long did the controlled field trial take to double fish settlement?', '["Six days","Six weeks","Six months","Six years"]', 'Six weeks', 'The passage notes: "Within six weeks, fish settlement doubled compared with silent control sites."'),
  (0, 5, 'mcq', 'Which word is closest in meaning to "degraded" as used in the passage?', '["Decorated","Damaged","Expanded","Measured"]', 'Damaged', 'In ecological context, degraded refers to a habitat whose quality has been damaged or reduced.'),
  (1, 6, 'mcq', 'Choose the correct academic collocation: "The research team ______ a comprehensive survey of postgraduate employability."', '["conducted","did make","invented","spoke"]', 'conducted', '"Conduct a survey" is the standard academic collocation.'),
  (1, 7, 'mcq', 'Choose the grammatically correct sentence:', '["Neither the dean nor the professors was informed of the schedule change.","Neither the dean nor the professors were informed of the schedule change.","Neither the dean or the professors were informed of the schedule change.","Neither the dean nor the professors has been informed of the schedule change."]', 'Neither the dean nor the professors were informed of the schedule change.', 'With "neither...nor", the verb agrees with the closer subject ("professors", plural → "were").'),
  (1, 8, 'mcq', 'Select the best linking word: "Tuition costs vary significantly between regions; ______, students should compare living expenses before deciding."', '["consequently","although","despite","unless"]', 'consequently', '"Consequently" properly introduces a logical result after a semicolon.'),
  (1, 9, 'mcq', 'Choose the best word to complete the sentence: "Universities require applicants to submit ______ copies of their academic transcripts."', '["verified","verifying","verify","verification"]', 'verified', 'The past participle adjective "verified" modifies "copies".'),
  (1, 10, 'fill_blank', 'Complete the sentence with one word: "Admission offers are always ______ to meeting the conditions listed in the letter." (Hint: s _ b _ e c t)', '[]', 'subject', '"Subject to" is the exact formal academic phrase meaning dependent upon.')
) AS q(section_index, question_number, question_type, prompt, options, correct_answer, explanation)
WHERE t.slug = 'pte-academic-reading-language-practice-1'
ON CONFLICT (test_id, question_number) DO NOTHING;

-- Questions for PTE Academic Listening Practice Test 1
INSERT INTO mock_test_questions (test_id, section_index, question_number, question_type, prompt, options, correct_answer, explanation, points)
SELECT t.id, q.section_index, q.question_number, q.question_type, q.prompt, q.options::jsonb, q.correct_answer, q.explanation, 1
FROM mock_tests t
CROSS JOIN (VALUES
  (0, 1, 'mcq', 'Highlight Correct Summary: Which summary best represents the neuroscience lecture?', '["All-night study sessions improve factual recall by 25 percent.","Both deep slow-wave sleep and REM sleep play distinct roles in consolidating memory and boosting exam performance.","Only REM sleep matters for students preparing for factual exams.","The neocortex erases newly learned information during slow-wave sleep."]', 'Both deep slow-wave sleep and REM sleep play distinct roles in consolidating memory and boosting exam performance.', 'The lecture explains how slow-wave sleep transfers facts to the neocortex while REM sleep boosts creative connections, improving performance by up to 25%.'),
  (0, 2, 'mcq', 'According to the speaker, which brain structure replays newly learned facts during deep slow-wave sleep?', '["The cerebellum","The hippocampus","The brainstem","The optic nerve"]', 'The hippocampus', 'The neuroscientist states that during deep slow-wave sleep, the hippocampus replays newly learned facts.'),
  (0, 3, 'mcq', 'What is the primary benefit of REM sleep mentioned in the lecture?', '["Increasing physical stamina","Strengthening creative problem-solving by connecting new and existing knowledge","Shortening the hours of sleep required","Replacing the need to attend lectures"]', 'Strengthening creative problem-solving by connecting new and existing knowledge', 'REM sleep is specifically highlighted for strengthening creative problem-solving.'),
  (1, 4, 'mcq', 'Highlight Correct Summary: Which statement best summarises the economics briefing?', '["Remote work has eliminated all suburban businesses.","Hybrid work shifted economic activity toward suburban areas and widened hiring pools, but requires intentional onboarding for new graduates.","Employers refuse to hire graduates remotely due to real estate costs.","Downtown retail districts doubled their mid-week traffic."]', 'Hybrid work shifted economic activity toward suburban areas and widened hiring pools, but requires intentional onboarding for new graduates.', 'The briefing balances suburban growth and wider hiring pools with the need for structured onboarding for early-career graduates.'),
  (1, 5, 'mcq', 'Which areas experienced notable economic growth under hybrid work schedules?', '["Only international airports","Suburban cafes, co-working spaces and regional towns","Downtown parking garages","Print newspaper publishers"]', 'Suburban cafes, co-working spaces and regional towns', 'The economist explicitly cites suburban cafes, co-working spaces and regional towns.'),
  (1, 6, 'mcq', 'Why must managers invest in structured onboarding for hybrid teams?', '["To increase downtown rent","So early-career graduates still receive informal coaching from experienced colleagues","To replace digital communication tools","To shorten business hours"]', 'So early-career graduates still receive informal coaching from experienced colleagues', 'Structured onboarding ensures early-career graduates still benefit from coaching by experienced colleagues.')
) AS q(section_index, question_number, question_type, prompt, options, correct_answer, explanation)
WHERE t.slug = 'pte-academic-listening-summary-practice-1'
ON CONFLICT (test_id, question_number) DO NOTHING;
