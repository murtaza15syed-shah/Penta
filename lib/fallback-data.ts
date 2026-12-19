import { BRITISH_COUNCIL_IELTS_TESTS } from './ielts-mock-data';
import type {
  HomepageSection,
  Destination,
  Course,
  Service,
  PageContent,
  MockTest,
  MockTestQuestion,
  TickerConfig,
  BlogPost,
} from './types';

export const FALLBACK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    slug: 'how-to-choose-your-study-abroad-destination',
    title: 'How to Choose the Right Study Abroad Destination from Pakistan',
    excerpt:
      'A practical checklist for Pakistani students and parents comparing tuition budgets, degree duration, English tests and post-study options.',
    body:
      "Choosing a country for your international degree is one of the most important decisions you and your family will make. Rather than relying on trends alone, start with four practical questions:\n\n1. Academic Fit & Degree Structure\nCompare programme length and curriculum style. For example, taught master's degrees in the UK often take one year, whereas many programmes in Canada, the US, Australia and Germany span 1.5 to 2 years.\n\n2. Total Budget (Tuition + Living Costs)\nLook beyond tuition fees alone. Factor in accommodation, mandatory health insurance, semester contributions, visa fees and proof-of-funds requirements.\n\n3. Entry & Language Requirements\nCheck whether your current qualifications (HSSC, A-Levels, or Bachelor's) qualify for direct entry or a pathway year, and confirm whether IELTS or PTE Academic is accepted by your target universities.\n\n4. Official Verification & Honest Guidance\nAlways confirm current admission criteria and visa regulations on official university and government portals. Speak with a PENTA consultant to build a realistic shortlist matched to your profile.",
    category: 'Study Abroad Guide',
    cover_image_url:
      'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1400',
    author_name: 'PENTA Guidance Team',
    read_time_minutes: 4,
    seo_title: 'How to Choose a Study Abroad Destination | PENTA Foreign Education',
    seo_description:
      'Practical guidance for Pakistani students comparing international study destinations, budgets, degree lengths and requirements.',
    is_published: true,
    is_sample: true,
    published_at: '2026-12-18T12:00:00.000Z',
  },
  {
    id: 'blog-2',
    slug: 'ielts-vs-pte-academic-which-test-fits-you',
    title: 'IELTS vs PTE Academic: Understanding the Differences Before You Prepare',
    excerpt:
      "Compare test formats, scoring scales and preparation tips — plus how to try free practice tests in PENTA's AI Student Corner.",
    body:
      "Most English-taught international universities accept IELTS Academic, and a large number also accept PTE Academic — though individual university and visa rules vary by country and programme.\n\nKey Format Differences\n- IELTS Academic uses a 1.0–9.0 band scale and offers computer-delivered or paper-based exams with a face-to-face or video-call speaking interview.\n- PTE Academic is fully computer-based, scored on a 10–90 scale, with integrated tasks that assess speaking, listening, reading and writing together.\n\nHow to Prepare Effectively\n1. Confirm which test your shortlisted universities and student visa route accept before booking.\n2. Take a timed diagnostic practice test to identify whether reading speed, listening detail, academic writing or speaking fluency needs the most focus.\n3. Practice regularly under realistic time limits — you can attempt free IELTS and PTE mock tests anytime in PENTA's AI Student Corner without creating an account.",
    category: 'Test Preparation',
    cover_image_url:
      'https://images.pexels.com/photos/301926/pexels-photo-301926.jpeg?auto=compress&cs=tinysrgb&w=1400',
    author_name: 'PENTA Guidance Team',
    read_time_minutes: 3,
    seo_title: 'IELTS vs PTE Academic Guide | PENTA Foreign Education',
    seo_description:
      'Compare IELTS Academic and PTE Academic test formats, scoring scales and preparation tips for study abroad applicants.',
    is_published: true,
    is_sample: true,
    published_at: '2026-12-18T12:00:00.000Z',
  },
];

export const FALLBACK_TICKER: TickerConfig = {
  is_enabled: false,
  message: 'Applications are now open for the September 2027 intake! Contact our consultants today.',
  background_color: '#12345A',
  text_color: '#FFFFFF',
  speed: 30,
  display_mode: 'scroll',
  scope: 'all',
};

export const FALLBACK_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: 'fallback-hero',
    section_key: 'hero',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Hero',
    sort_order: 1,
    is_visible: true,
    content: {
      headline: 'Your Future Has No Borders.',
      subtext:
        'Explore international education opportunities and take the next step towards your global future with PENTA Foreign Education.',
      primary_button_label: 'Chat With Our Consultants',
      primary_button_link: 'whatsapp',
      secondary_button_label: 'Explore Destinations',
      secondary_button_link: '/destinations',
      image_url:
        'https://images.pexels.com/photos/39192316/pexels-photo-39192316.jpeg?auto=compress&cs=tinysrgb&w=1920',
      overlay_opacity: 60,
    },
  },
  {
    id: 'fallback-destinations',
    section_key: 'destinations',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Study Destinations',
    sort_order: 2,
    is_visible: true,
    content: {
      heading: 'Explore Study Destinations',
      subtext:
        'Discover the countries where students from Pakistan are building their international education journeys.',
      link_label: 'View All Destinations',
      link_href: '/destinations',
    },
  },
  {
    id: 'fallback-why',
    section_key: 'why',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Why Choose PENTA?',
    sort_order: 3,
    is_visible: true,
    content: {
      heading: 'Why Choose PENTA?',
      subtext: 'Personal guidance at every step of your study-abroad journey.',
      items: [
        {
          icon: 'compass',
          title: 'Study Abroad Guidance',
          description:
            'Honest, up-to-date advice on studying abroad from consultants who listen to your goals.',
        },
        {
          icon: 'building-2',
          title: 'University Selection',
          description:
            'Help finding universities that match your profile, budget and ambitions.',
        },
        {
          icon: 'book-open',
          title: 'Course Selection',
          description:
            'Guidance on programmes and fields that fit your strengths and career plans.',
        },
        {
          icon: 'file-text',
          title: 'Admission Application Support',
          description:
            'Step-by-step help preparing strong, complete admission applications.',
        },
        {
          icon: 'stamp',
          title: 'Visa Guidance',
          description:
            'Clear, practical guidance on student visa requirements and documentation.',
        },
        {
          icon: 'heart-handshake',
          title: 'Personalized Student Counselling',
          description:
            'One-to-one counselling focused on you, your future and the questions your family cares about.',
        },
      ],
    },
  },
  {
    id: 'fallback-services',
    section_key: 'services',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Our Services',
    sort_order: 4,
    is_visible: true,
    content: {
      heading: 'Our Services',
      subtext: 'Support for every stage of your international education journey.',
      link_label: 'See All Services',
      link_href: '/services',
    },
  },
  {
    id: 'fallback-universities',
    section_key: 'universities',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Popular Universities',
    sort_order: 5,
    is_visible: true,
    content: {
      heading: 'Popular Universities',
      subtext:
        'A selection of universities our students ask about. Talk to a consultant for guidance on where you could apply.',
      note: 'Featured listings are for information only and do not imply a partnership with PENTA.',
      link_label: 'Browse All Universities',
      link_href: '/universities',
    },
  },
  {
    id: 'fallback-courses',
    section_key: 'courses',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Popular Courses',
    sort_order: 6,
    is_visible: true,
    content: {
      heading: 'Popular Courses',
      subtext: 'Fields of study in demand among international students.',
      link_label: 'Explore All Courses',
      link_href: '/courses',
    },
  },
  {
    id: 'fallback-scholarships',
    section_key: 'scholarships',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Scholarships',
    sort_order: 7,
    is_visible: true,
    content: {
      heading: 'Scholarship Highlights',
      subtext:
        'An introduction to scholarship opportunities. Availability and eligibility are always subject to official university requirements.',
      link_label: 'View All Scholarships',
      link_href: '/scholarships',
    },
  },
  {
    id: 'fallback-how',
    section_key: 'how',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'How It Works',
    sort_order: 8,
    is_visible: true,
    content: {
      heading: 'How It Works',
      subtext: 'Your journey with PENTA, step by step.',
      steps: [
        { title: 'Contact PENTA', description: 'Reach us on WhatsApp to start the conversation.' },
        { title: 'Discuss Your Goals', description: 'Talk through your education goals with a consultant.' },
        { title: 'Explore Destinations & Universities', description: 'Discover suitable countries, universities and courses.' },
        { title: 'Admission Application Guidance', description: 'Get guidance preparing and submitting applications.' },
        { title: 'Visa Guidance', description: 'Understand visa requirements and documentation.' },
        { title: 'Prepare For Your Journey', description: 'Get ready for your international education journey.' },
      ],
    },
  },
  {
    id: 'fallback-stories',
    section_key: 'stories',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Student Success Stories',
    sort_order: 9,
    is_visible: true,
    content: {
      heading: 'Student Success Stories',
      subtext:
        'Real experiences from students we have guided. New stories are added as they are approved and published.',
    },
  },
  {
    id: 'fallback-ai',
    section_key: 'ai_corner',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'AI Student Corner',
    sort_order: 10,
    is_visible: true,
    content: {
      heading: 'AI Student Corner',
      subtext:
        'Free practice tools and an AI assistant to help you prepare — while your consultant guides your personal journey.',
      items: [
        {
          icon: 'headphones',
          title: 'IELTS Mock Tests',
          description:
            'Practice listening, reading, writing and speaking with timed exercises and estimated feedback.',
          href: '/student-corner/ielts',
        },
        {
          icon: 'mic',
          title: 'PTE Mock Tests',
          description:
            'Practice PTE-style tasks with automated feedback. Practice estimates only.',
          href: '/student-corner/pte',
        },
        {
          icon: 'bot',
          title: 'AI Study Abroad Assistant',
          description:
            'Ask general questions about destinations, courses, scholarships and preparation.',
          href: '/student-corner/assistant',
        },
      ],
    },
  },
  {
    id: 'fallback-cta',
    section_key: 'cta',
    section_type: 'builtin',
    background_tone: 'auto',
    title: 'Final Call To Action',
    sort_order: 11,
    is_visible: true,
    content: {
      heading: 'Start Your Journey With PENTA.',
      subtext:
        'Speak with a PENTA consultant and take the first step towards your international education.',
      button_label: 'Chat With Our Consultants',
      button_link: 'whatsapp',
    },
  },
];

export const FALLBACK_DESTINATIONS: Destination[] = [
  {
    id: 'dest-uk',
    slug: 'united-kingdom',
    name: 'United Kingdom',
    flag_emoji: '🇬🇧',
    short_description:
      "World-renowned universities and one-year master's degrees in a historic, English-speaking environment.",
    intro:
      "The United Kingdom is home to some of the world's oldest and most respected universities, offering globally recognised degrees — often in shorter timeframes than elsewhere.",
    image_url:
      'https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 1,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Globally respected qualifications',
        'Wide range of scholarship options',
        'Multicultural student communities',
        'Post-study work opportunities for graduates',
      ],
      education_system:
        "UK higher education typically features three-year undergraduate bachelor's degrees (four years in Scotland) and intensive one-year taught master's degrees, alongside research programmes (MPhil/PhD).",
      admission_requirements: [
        "Academic transcripts and certificates relevant to the chosen level (A-Levels, Intermediate/HSSC, or Bachelor's degree)",
        'Proof of English language proficiency (IELTS or PTE Academic where accepted)',
        'Statement of Purpose (SOP) and academic/professional references',
        'Valid passport and programme-specific portfolio or interview where required',
      ],
      application_process: [
        'Shortlist suitable UK universities and courses based on academic profile and budget',
        'Prepare transcripts, English test results, personal statement and references',
        'Submit applications via UCAS (undergraduate) or directly to universities (postgraduate)',
        'Receive offer letter, meet conditions and obtain Confirmation of Acceptance for Studies (CAS)',
        'Apply for the UK Student visa and prepare for departure',
      ],
      student_guidance:
        'Start researching intakes (typically September and January) 6 to 9 months ahead so you have ample time for English tests, scholarship deadlines and visa documentation.',
      faqs: [
        {
          q: "How long is a master's degree in the UK?",
          a: "Most full-time taught master's degrees take one academic year (12 months), though some programmes include an optional placement year.",
        },
        {
          q: 'Can Pakistani students apply with Intermediate (HSSC)?',
          a: 'Many UK universities offer Foundation Year or International Year One pathways for HSSC graduates, while A-Level or IB students often apply directly to Year 1.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-us',
    slug: 'united-states',
    name: 'United States',
    flag_emoji: '🇺🇸',
    short_description:
      'Flexible programmes, leading research universities and unmatched campus diversity.',
    intro:
      'The United States offers exceptional academic flexibility, from liberal arts colleges to major research universities, with opportunities across every field of study.',
    image_url:
      'https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 2,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Flexible academic programmes',
        'Leading research opportunities',
        'Diverse campus communities',
        'Extensive financial aid at some institutions',
      ],
      education_system:
        "The US system offers four-year undergraduate bachelor's degrees with flexible major/minor selection, two-year associate degrees, and one-to-two-year graduate master's and doctoral programmes.",
      admission_requirements: [
        'Official high school or university transcripts',
        'English proficiency scores (IELTS, TOEFL, PTE or Duolingo where accepted)',
        'Standardised tests such as SAT/ACT or GRE/GMAT where required',
        'Personal essays, recommendations and financial proof for Form I-20',
      ],
      application_process: [
        'Explore accredited US institutions matching academic goals and budget',
        'Verify test policies and deadlines (Early Action/Decision or Regular)',
        'Submit applications via Common App or university portals',
        'Review offers and financial aid packages, then request Form I-20',
        'Complete DS-160, pay SEVIS fee and attend the US F-1 student visa interview',
      ],
      student_guidance:
        'US scholarship and Fall admission deadlines often close 8 to 12 months before classes begin. Plan early for essays and testing.',
      faqs: [
        {
          q: 'Are SAT or GRE scores always mandatory?',
          a: 'Many US institutions are test-optional, though requirements differ by university and department. Always verify on the official admissions page.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-ca',
    slug: 'canada',
    name: 'Canada',
    flag_emoji: '🇨🇦',
    short_description:
      'Welcoming communities, quality education and clear pathways for international graduates.',
    intro:
      'Canada is known for its friendly, safe and multicultural society, with universities and colleges that are respected worldwide.',
    image_url:
      'https://images.pexels.com/photos/374870/pexels-photo-374870.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 3,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Welcoming, safe environment',
        'Quality education at reasonable cost',
        'Work opportunities during study',
        'Clear post-graduation pathways',
      ],
      education_system:
        "Canada provides university degrees (3–4 year bachelor's and 1–2 year master's) alongside career-focused college diplomas and postgraduate certificates.",
      admission_requirements: [
        'Recognised academic transcripts and graduation certificates',
        'English or French language proficiency meeting institutional requirements',
        'Statement of Purpose, CV and references where requested',
        'Proof of financial support and Provincial Attestation Letter (PAL) where applicable',
      ],
      application_process: [
        'Choose a Designated Learning Institution (DLI) and eligible programme',
        'Prepare academic documents and English language scores',
        'Submit applications ahead of Fall, Winter or Summer deadlines',
        'Accept Letter of Acceptance (LOA) and complete deposit / PAL steps',
        'Apply for a Canadian Study Permit following current IRCC rules',
      ],
      student_guidance:
        'Canadian study permit policies update periodically; confirm current IRCC requirements alongside institutional rules.',
      faqs: [
        {
          q: 'What is a Designated Learning Institution (DLI)?',
          a: 'A DLI is a school approved by a provincial or territorial government in Canada to host international students.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-au',
    slug: 'australia',
    name: 'Australia',
    flag_emoji: '🇦🇺',
    short_description:
      'Top-ranked universities, vibrant cities and strong support for international students.',
    intro:
      'Australia combines world-class education with an outstanding lifestyle, and its universities welcome students from all over the world.',
    image_url:
      'https://images.pexels.com/photos/995764/pexels-photo-995764.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 4,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Globally ranked universities',
        'Strong student support services',
        'Work rights for students',
        'Beautiful, diverse environment',
      ],
      education_system:
        "Australia's AQF framework covers vocational diplomas, 3–4 year bachelor's degrees, 1.5–2 year master's degrees and research doctorates.",
      admission_requirements: [
        'Verified academic transcripts and certificates',
        'Accepted English score (IELTS, PTE Academic or equivalent)',
        'Genuine Student (GS) statement explaining study and career plans',
        'Overseas Student Health Cover (OSHC) and Confirmation of Enrolment (CoE)',
      ],
      application_process: [
        'Identify CRICOS-registered Australian universities and courses',
        'Submit admission application with transcripts and English test results',
        'Complete Genuine Student and financial checks',
        'Accept offer, arrange OSHC and receive Confirmation of Enrolment (CoE)',
        'Apply for the Subclass 500 Student visa',
      ],
      student_guidance:
        'Main intakes are February and July. Prepare authentic academic and financial documents well ahead of university cut-off dates.',
      faqs: [
        {
          q: 'What is OSHC?',
          a: 'Overseas Student Health Cover (OSHC) is mandatory health insurance required for international students in Australia.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-eu',
    slug: 'europe',
    name: 'Europe',
    flag_emoji: '🇪🇺',
    short_description:
      'Diverse countries, centuries-old universities and programmes across many languages.',
    intro:
      'Europe offers extraordinary variety — from technical institutes to classical universities — with options across many countries and cultures.',
    image_url:
      'https://images.pexels.com/photos/208701/pexels-photo-208701.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 5,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Wide choice of countries and cultures',
        'Many English-taught programmes',
        'Rich history and travel opportunities',
        'Range of tuition levels',
      ],
      education_system:
        "Most European universities follow the Bologna Process (3-year Bachelor's, 2-year Master's and Doctoral degrees using ECTS credits).",
      admission_requirements: [
        'Academic transcripts meeting host country recognition rules',
        'English proficiency (for English-taught degrees) or local language proof',
        'Motivation letter, CV and references',
        'Country-specific visa and proof-of-funds documents',
      ],
      application_process: [
        'Shortlist European countries and English-taught degrees matching your budget',
        'Verify national portals and degree equivalence steps',
        'Submit applications before national autumn/spring deadlines',
        'Secure admission offer, accommodation and health insurance',
        'Apply for the national long-stay student visa',
      ],
      student_guidance:
        'Compare tuition fees alongside monthly living costs and local student work rules in each European country.',
      faqs: [
        {
          q: 'Can I study in English in Europe?',
          a: "Yes. Thousands of bachelor's and master's programmes across Europe are taught completely in English.",
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-de',
    slug: 'germany',
    name: 'Germany',
    flag_emoji: '🇩🇪',
    short_description:
      'Engineering excellence and low or no tuition fees at public universities.',
    intro:
      'Germany is a leader in engineering, manufacturing and applied sciences, with public universities that charge little or no tuition.',
    image_url:
      'https://images.pexels.com/photos/109629/pexels-photo-109629.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 6,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Low or no tuition at public universities',
        'Strong engineering and applied sciences',
        'Industry-linked study programmes',
        'Large international community',
      ],
      education_system:
        'Germany offers research universities (Universitäten) and universities of applied sciences (Fachhochschulen / HAW) renowned for engineering, science and technology.',
      admission_requirements: [
        'Recognised entrance qualification (Studienkolleg/A-Levels or relevant Bachelor degree)',
        'English proficiency (IELTS/TOEFL) or German proficiency (TestDaF/DSH)',
        'Blocked account (Sperrkonto) or approved financial proof',
        'Document verification requirements as specified by the German mission',
      ],
      application_process: [
        'Check degree recognition (DAAD / Anabin) and language of instruction',
        'Prepare transcripts, language scores and motivation letter',
        'Apply via uni-assist or university application portals',
        'Receive admission letter and open blocked account + health insurance',
        'Book German national student visa appointment early',
      ],
      student_guidance:
        'Plan well ahead for German visa appointments and check whether your chosen programme requires uni-assist pre-review.',
      faqs: [
        {
          q: 'Are public universities in Germany tuition-free?',
          a: 'Most German public universities charge no standard tuition fees (only a modest semester fee), though exceptions exist in certain states and programmes.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-nz',
    slug: 'new-zealand',
    name: 'New Zealand',
    flag_emoji: '🇳🇿',
    short_description:
      'Supportive universities, stunning landscapes and a relaxed, friendly culture.',
    intro:
      'New Zealand offers quality education in a safe, welcoming environment with a strong focus on practical skills and innovation.',
    image_url:
      'https://images.pexels.com/photos/534164/pexels-photo-534164.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 7,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'Supportive learning environment',
        'Safe and friendly society',
        'Practical, innovative teaching',
        'Outdoor lifestyle',
      ],
      education_system:
        "New Zealand has eight public universities plus institutes of technology offering internationally recognised bachelor's, postgraduate diploma, master's and doctoral degrees.",
      admission_requirements: [
        'Academic transcripts and graduation certificates',
        'English proficiency (IELTS, PTE Academic or equivalent)',
        'Statement of Purpose and CV where required',
        'Evidence of funds and medical/character checks where applicable',
      ],
      application_process: [
        'Select an NZQA-approved university and course',
        'Submit application with verified documents',
        'Receive Offer of Place and arrange required tuition/insurance',
        'Apply for the New Zealand Fee Paying Student Visa',
      ],
      student_guidance: 'Main intakes are February and July each year.',
      faqs: [
        {
          q: 'How many public universities are in New Zealand?',
          a: 'New Zealand has eight state-funded universities across the North and South Islands.',
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
  {
    id: 'dest-other',
    slug: 'other-destinations',
    name: 'Other Destinations',
    flag_emoji: '🌍',
    short_description:
      'Ireland, Malaysia, Türkiye, and more — ask a consultant about the full range of options.',
    intro:
      'Beyond the most popular destinations, PENTA can guide you towards other countries that may suit your goals and budget.',
    image_url:
      'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1600',
    sort_order: 8,
    is_published: true,
    is_sample: true,
    content: {
      why_study: [
        'More options to match your budget',
        'Emerging study destinations',
        'Unique programme strengths',
        'Ask a consultant for guidance',
      ],
      education_system:
        'Countries including Ireland, Malaysia, Türkiye, Italy, Hungary and the UAE offer English-taught international degrees across diverse tuition budgets.',
      admission_requirements: [
        'Recognised academic transcripts and certificates',
        'English language test or medium-of-instruction proof where accepted',
        'Valid passport and country-specific admission materials',
      ],
      application_process: [
        'Discuss your budget, study field and career goals with a PENTA consultant',
        'Compare accredited universities and recognition guidelines',
        'Prepare complete admission and visa files',
      ],
      student_guidance:
        'Always verify institutional accreditation and Pakistan HEC equivalence rules before committing to an overseas programme.',
      faqs: [
        {
          q: 'How do I check if a foreign degree is recognised?',
          a: "Verify accreditation with the host country's education authority and Pakistan's Higher Education Commission (HEC).",
        },
      ],
      note: 'Sample content — replace with verified information in the Admin Dashboard.',
    },
  },
];

export const FALLBACK_COURSES: Course[] = [
  {
    id: 'course-cs',
    slug: 'computer-science',
    name: 'Computer Science',
    field: 'Computing',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–4 yrs (UG) / 1–2 yrs (PG)',
    destinations: ['United Kingdom', 'United States', 'Canada', 'Australia', 'Germany'],
    description:
      'From programming and data to cybersecurity, computing graduates are in demand worldwide.',
    icon: 'laptop',
    sort_order: 1,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-ba',
    slug: 'business-administration',
    name: 'Business Administration',
    field: 'Business',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–4 yrs (UG) / 1–2 yrs (MBA/MSc)',
    destinations: ['United Kingdom', 'United States', 'Canada', 'Australia', 'Europe'],
    description:
      'Learn how organisations run — strategy, finance, marketing and leadership.',
    icon: 'briefcase',
    sort_order: 2,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-eng',
    slug: 'engineering',
    name: 'Engineering',
    field: 'Engineering',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–4 yrs (UG) / 1–2 yrs (PG)',
    destinations: ['Germany', 'United Kingdom', 'United States', 'Canada', 'Australia'],
    description:
      'Mechanical, electrical, civil and more — build the systems the world runs on.',
    icon: 'cog',
    sort_order: 3,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-med',
    slug: 'medicine-health-sciences',
    name: 'Medicine & Health Sciences',
    field: 'Health',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–6 yrs depending on programme',
    destinations: ['United Kingdom', 'Australia', 'Europe', 'Other Destinations'],
    description:
      'Programmes across medicine, nursing, public health and allied health fields.',
    icon: 'heart-pulse',
    sort_order: 4,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-ai',
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    field: 'Computing',
    study_level: 'Postgraduate',
    duration: '1–2 years',
    destinations: ['United Kingdom', 'United States', 'Canada', 'Germany'],
    description:
      'Machine learning, robotics and data science at the frontier of technology.',
    icon: 'brain-circuit',
    sort_order: 5,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-it',
    slug: 'information-technology',
    name: 'Information Technology',
    field: 'Computing',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–4 yrs (UG) / 1–2 yrs (PG)',
    destinations: ['Australia', 'Canada', 'United Kingdom', 'New Zealand'],
    description:
      'Networks, cloud, systems and support — the backbone of modern organisations.',
    icon: 'server',
    sort_order: 6,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-ss',
    slug: 'social-sciences',
    name: 'Social Sciences',
    field: 'Social Sciences',
    study_level: 'Undergraduate & Postgraduate',
    duration: '3–4 yrs (UG) / 1–2 yrs (PG)',
    destinations: ['United Kingdom', 'Europe', 'United States', 'Canada'],
    description:
      'Psychology, sociology, international relations and understanding people and society.',
    icon: 'users',
    sort_order: 7,
    is_published: true,
    is_sample: true,
  },
  {
    id: 'course-other',
    slug: 'other-fields',
    name: 'Other Fields',
    field: 'General',
    study_level: 'All Levels',
    duration: 'Varies by programme',
    destinations: ['United Kingdom', 'United States', 'Canada', 'Australia', 'Europe'],
    description:
      'Many more fields are available — ask a consultant about your area of interest.',
    icon: 'library',
    sort_order: 8,
    is_published: true,
    is_sample: true,
  },
];

export const FALLBACK_SERVICES: Service[] = [
  {
    id: 'srv-1',
    slug: 'study-abroad-counselling',
    title: 'Study Abroad Counselling',
    icon: 'compass',
    short_description:
      'One-to-one guidance on your study-abroad options, based on your goals and circumstances.',
    content: {
      expect:
        'An honest conversation about your options — destinations, budgets, timelines and what you want to achieve.',
      how_we_help:
        'Your PENTA consultant listens first, then helps you build a realistic plan for studying abroad. No guarantees — just clear, personal guidance.',
      note: 'Editable in the Admin Dashboard.',
    },
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'srv-2',
    slug: 'university-selection',
    title: 'University Selection',
    icon: 'building-2',
    short_description:
      'Help finding universities that genuinely fit your profile, budget and ambitions.',
    content: {
      expect: 'A shortlist of universities matched to your academics, budget and preferences.',
      how_we_help:
        'We compare programmes, locations and costs with you, so you can apply with confidence. Final admission decisions always rest with the universities.',
    },
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'srv-3',
    slug: 'course-selection',
    title: 'Course Selection',
    icon: 'book-open',
    short_description:
      'Guidance on programmes and fields that fit your strengths and career plans.',
    content: {
      expect: 'Clear explanations of courses, entry requirements and where they can lead.',
      how_we_help:
        'We help you understand the differences between programmes and choose the one that fits your future plans.',
    },
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'srv-4',
    slug: 'admission-application-assistance',
    title: 'Admission Application Assistance',
    icon: 'file-text',
    short_description: 'Step-by-step help preparing strong, complete admission applications.',
    content: {
      expect:
        'Support with documents, forms and deadlines so your application is complete and on time.',
      how_we_help:
        'We guide you through each application requirement. Universities make all admission decisions.',
    },
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'srv-5',
    slug: 'scholarship-guidance',
    title: 'Scholarship Guidance',
    icon: 'award',
    short_description: 'Understanding scholarship options and what they require.',
    content: {
      expect: 'An overview of scholarships relevant to your profile and how to apply for them.',
      how_we_help:
        'We help you understand eligibility rules and deadlines. Scholarship awards are decided by the institutions offering them.',
    },
    sort_order: 5,
    is_published: true,
  },
  {
    id: 'srv-6',
    slug: 'visa-guidance',
    title: 'Visa Guidance',
    icon: 'stamp',
    short_description: 'Clear, practical guidance on student visa requirements and documentation.',
    content: {
      expect: 'A clear explanation of the visa process, documents and preparation for your destination.',
      how_we_help:
        'We help you prepare your visa application file. All visa decisions are made by the relevant authorities.',
    },
    sort_order: 6,
    is_published: true,
  },
  {
    id: 'srv-7',
    slug: 'pre-departure-guidance',
    title: 'Pre-Departure Guidance',
    icon: 'plane',
    short_description: 'Preparing you for life as an international student before you fly.',
    content: {
      expect:
        'Practical advice on travel, accommodation, banking, insurance and settling in.',
      how_we_help:
        'We walk you through what to expect so your arrival feels less daunting.',
    },
    sort_order: 7,
    is_published: true,
  },
];

export const FALLBACK_PAGES: Record<string, PageContent> = {
  about: {
    id: 'page-about',
    slug: 'about',
    page_type: 'page',
    title: 'About PENTA Foreign Education',
    subtitle: 'Honest, student-first guidance for international education.',
    seo_title: 'About PENTA Foreign Education',
    seo_description:
      'Learn about PENTA Foreign Education, our mission, vision, values and student-centred approach to studying abroad.',
    is_published: true,
    is_sample: true,
    content: {
      introduction:
        'PENTA Foreign Education is an international education consultancy dedicated to helping Pakistani students and families navigate studying abroad with clarity, honesty and personal care.',
      mission:
        'To provide clear, accurate and student-focused guidance on international study destinations, universities, courses, scholarships and application preparation.',
      vision:
        'To be a trusted partner for students and parents seeking transparent, reliable advice on building an international academic future.',
      values: [
        {
          title: 'Honesty & Transparency',
          description:
            'We share realistic options and clear explanations — never guarantees of admission, scholarships or visas.',
        },
        {
          title: 'Student-First Advice',
          description:
            "Every recommendation is shaped around the student's academic background, budget and career goals.",
        },
        {
          title: 'Thorough Preparation',
          description:
            'We help students prepare complete, well-organised applications and understand every step ahead.',
        },
        {
          title: 'Accessible Support',
          description:
            'From early exploration and free IELTS/PTE practice to pre-departure guidance, we remain approachable.',
        },
      ],
      approach: [
        'We begin by listening carefully to the student and their family — understanding academic background, interests, preferred destinations and budget.',
        'We help students compare suitable destinations, universities and courses using verified, official information.',
        'We guide students through application checklists, scholarship research, visa documentation and pre-departure preparation while reminding them that final decisions always rest with universities and official authorities.',
      ],
      team: [],
      note: "Editable content — update with PENTA's verified company profile and team details in the Admin Dashboard.",
    },
  },
  contact: {
    id: 'page-contact',
    slug: 'contact',
    page_type: 'page',
    title: 'Contact PENTA Foreign Education',
    subtitle: 'Speak with our consultants for personal study-abroad guidance.',
    seo_title: 'Contact Us — PENTA Foreign Education',
    seo_description:
      'Get in touch with PENTA Foreign Education via WhatsApp or enquiry form for personalised study-abroad guidance.',
    is_published: true,
    is_sample: true,
    content: {
      introduction:
        'Whether you are just starting to explore study destinations or preparing your university application, our consultants are here to answer your questions clearly and honestly.',
      whatsapp_heading: 'Fastest Way to Reach Us: WhatsApp Consultation',
      whatsapp_description:
        'Start a direct conversation with a PENTA consultant on WhatsApp. Share your preferred country, study level or question and we will guide you through your next steps.',
      form_heading: 'Send Us an Enquiry',
      form_description:
        'Prefer to write to us? Fill in the form below and our team will respond using the contact details you provide.',
      guidance_note:
        'Please verify all official deadlines and admission rules directly with universities. PENTA provides guidance and support; admission and visa decisions rest with the respective institutions and authorities.',
    },
  },
  'privacy-policy': {
    id: 'page-privacy',
    slug: 'privacy-policy',
    page_type: 'legal',
    title: 'Privacy Policy',
    subtitle: 'Draft policy — please review with legal counsel before publishing.',
    seo_title: 'Privacy Policy — PENTA Foreign Education',
    seo_description:
      'Read how PENTA Foreign Education handles personal information, student accounts and enquiry details.',
    is_published: true,
    is_sample: true,
    content: {
      draft_notice:
        'DRAFT LEGAL CONTENT: This page is an editable template for PENTA Foreign Education. Please review and customise it in the Admin Dashboard before treating it as a final legal document.',
      last_reviewed: 'Draft — pending administrator review',
      sections: [
        {
          heading: '1. Information We Collect',
          body: 'When you submit an enquiry, contact us via WhatsApp, or optionally create a Student Corner account, we may collect details you choose to provide such as your name, email address, phone number, study preferences and practice test results. Guest mock-test attempts do not require registration.',
        },
        {
          heading: '2. How We Use Information',
          body: 'We use the information you provide to respond to your study-abroad enquiries, save your optional practice test history, improve our website and provide educational guidance.',
        },
        {
          heading: '3. AI Practice Tools',
          body: 'Text or audio responses submitted in the AI Student Corner are processed server-side to generate automated educational feedback. Please do not enter sensitive personal, financial or passport information into AI practice tools.',
        },
        {
          heading: '4. Cookies and Essential Storage',
          body: 'We use essential cookies for secure session handling when administrators or students sign in. Please see our Cookie Policy for details.',
        },
        {
          heading: '5. Data Security & Retention',
          body: 'We apply reasonable technical safeguards to protect stored information. You may contact PENTA to request correction or deletion of your enquiry or optional student account data.',
        },
      ],
    },
  },
  terms: {
    id: 'page-terms',
    slug: 'terms',
    page_type: 'legal',
    title: 'Terms and Conditions',
    subtitle: 'Draft terms — please review with legal counsel before publishing.',
    seo_title: 'Terms and Conditions — PENTA Foreign Education',
    seo_description:
      'Terms and conditions governing use of the PENTA Foreign Education website and AI Student Corner.',
    is_published: true,
    is_sample: true,
    content: {
      draft_notice:
        'DRAFT LEGAL CONTENT: This page is an editable template for PENTA Foreign Education. Please review and customise it in the Admin Dashboard.',
      last_reviewed: 'Draft — pending administrator review',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          body: 'By accessing or using the PENTA Foreign Education website, you agree to these Terms and Conditions and our accompanying disclaimers.',
        },
        {
          heading: '2. Informational Purpose',
          body: 'Information about destinations, universities, courses and scholarships is provided for general educational guidance. Requirements, tuition fees and deadlines change regularly and must always be verified on official university or government websites.',
        },
        {
          heading: '3. No Guarantee of Outcomes',
          body: 'PENTA provides education consultancy and application guidance. We do not guarantee university admission, scholarship awards, visa approvals or examination scores.',
        },
        {
          heading: '4. No Implied University Partnerships',
          body: 'Listing a university or scholarship on this website is for informational purposes only and does not imply an official agency agreement or partnership unless explicitly stated.',
        },
      ],
    },
  },
  'cookie-policy': {
    id: 'page-cookie',
    slug: 'cookie-policy',
    page_type: 'legal',
    title: 'Cookie Policy',
    subtitle: 'Draft cookie policy — please review before publishing.',
    seo_title: 'Cookie Policy — PENTA Foreign Education',
    seo_description:
      'Information about essential cookies used on the PENTA Foreign Education website.',
    is_published: true,
    is_sample: true,
    content: {
      draft_notice:
        'DRAFT LEGAL CONTENT: Review and update this Cookie Policy in the Admin Dashboard if you add analytics or third-party scripts.',
      last_reviewed: 'Draft — pending administrator review',
      sections: [
        {
          heading: '1. What Are Cookies?',
          body: 'Cookies are small text files stored in your browser to keep websites functioning reliably and securely.',
        },
        {
          heading: '2. Essential Cookies We Use',
          body: 'We use strictly necessary HttpOnly session cookies to authenticate signed-in administrators and optional Student Corner accounts.',
        },
        {
          heading: '3. Managing Cookies',
          body: 'You can clear or block cookies through your browser settings at any time. Public pages and guest mock tests remain accessible without signing in.',
        },
      ],
    },
  },
  'ai-disclaimer': {
    id: 'page-ai-disclaimer',
    slug: 'ai-disclaimer',
    page_type: 'legal',
    title: 'AI Practice Disclaimer',
    subtitle: 'Important notice regarding AI-generated scores and study guidance.',
    seo_title: 'AI Practice Disclaimer — PENTA Foreign Education',
    seo_description:
      'Read the AI Practice Disclaimer for IELTS/PTE practice estimates, writing/speaking feedback and the AI Study Abroad Assistant.',
    is_published: true,
    is_sample: false,
    content: {
      draft_notice: 'IMPORTANT NOTICE: Editable disclaimer — review and maintain in the Admin Dashboard.',
      last_reviewed: 'Active practice notice',
      sections: [
        {
          heading: '1. Practice Estimates Only — Not Official Exam Scores',
          body: "All IELTS and PTE mock test scores, band estimates, writing evaluations and speaking assessments generated in PENTA's AI Student Corner are unofficial practice estimates only. They are not official IELTS or Pearson PTE Academic scores, and PENTA is not affiliated with official test providers.",
        },
        {
          heading: '2. Automated AI Feedback Limitations',
          body: 'AI writing and speaking feedback can highlight grammar, vocabulary, structure and fluency patterns, but automated scoring cannot fully replicate human examiners or official acoustic pronunciation grading. Microphone quality, background noise and accent variations may affect speech transcription.',
        },
        {
          heading: '3. AI Study Abroad Assistant Limitations',
          body: "The AI Study Abroad Assistant provides general information grounded in PENTA's website content. Always confirm admission requirements, scholarship deadlines and visa rules on official institutional or embassy websites and consult a PENTA adviser.",
        },
      ],
    },
  },
  'study-guidance-disclaimer': {
    id: 'page-guidance-disclaimer',
    slug: 'study-guidance-disclaimer',
    page_type: 'legal',
    title: 'Study Guidance Disclaimer',
    subtitle: 'Important notice regarding admissions, scholarships and visa decisions.',
    seo_title: 'Study Guidance Disclaimer — PENTA Foreign Education',
    seo_description:
      'Understand the advisory scope of PENTA Foreign Education consultancy guidance.',
    is_published: true,
    is_sample: false,
    content: {
      draft_notice: 'IMPORTANT NOTICE: Editable disclaimer — review and maintain in the Admin Dashboard.',
      last_reviewed: 'Active guidance notice',
      sections: [
        {
          heading: '1. Advisory Role Only',
          body: 'PENTA Foreign Education provides independent counselling, information and application guidance to help students prepare for international study. We do not make admission, scholarship or immigration decisions.',
        },
        {
          heading: '2. University Admissions & Scholarships',
          body: 'All admission offers, entry criteria, tuition fees and scholarship awards are determined solely by the respective universities and scholarship bodies.',
        },
        {
          heading: '3. Student Visa Decisions',
          body: 'Student visa eligibility, documentation rules, processing times and outcomes are determined strictly by the relevant embassy, high commission or immigration authority.',
        },
      ],
    },
  },
};

export const FALLBACK_MOCK_TESTS: Array<MockTest & { questions: MockTestQuestion[] }> = [
  ...BRITISH_COUNCIL_IELTS_TESTS,
  {
    id: 'mock-pte-reading-1',
    slug: 'pte-academic-reading-language-practice-1',
    exam_type: 'PTE',
    category: 'Reading & Language',
    title: 'PTE Academic Reading & Grammar — Practice Test 1',
    description:
      'PTE-style reading comprehension, vocabulary in context, academic collocations and grammar accuracy tasks scored on the 10–90 practice scale.',
    instructions:
      'Complete all 10 PTE Academic practice questions within 18 minutes. Scores are PENTA practice estimates (10–90 scale) and not official Pearson PTE scores.',
    duration_minutes: 18,
    difficulty: 'Intermediate',
    is_published: true,
    is_sample: true,
    sort_order: 3,
    sections: [
      {
        title: 'Part 1: Reading Comprehension & Inference',
        subtitle: 'Questions 1–5',
        passage:
          'Marine biologists studying coral reef recovery in the Indo-Pacific have discovered that acoustic landscapes play a surprising role in guiding juvenile fish back to damaged reefs. Healthy reefs emit a rich chorus of snapping shrimp and fish vocalisations that can be detected several kilometres away. When bleaching degrades a reef, it falls largely silent, discouraging young fish larvae from settling there. In controlled field trials, scientists placed underwater loudspeakers playing recordings of healthy reef sounds near degraded patches. Within six weeks, fish settlement doubled compared with silent control sites, accelerating algae removal and creating cleaner surfaces for new coral polyps to attach.',
      },
      {
        title: 'Part 2: Academic Vocabulary, Collocations & Grammar',
        subtitle: 'Questions 6–10',
        passage:
          'Complete each academic sentence below by selecting the most accurate word or grammatical structure, reflecting PTE Academic Reading & Writing: Fill in the Blanks skills.',
      },
    ],
    questions: [
      {
        id: 'pr1-q1',
        test_id: 'mock-pte-reading-1',
        section_index: 0,
        question_number: 1,
        question_type: 'mcq',
        prompt: 'What is the main finding of the Indo-Pacific coral reef study?',
        options: [
          'Juvenile fish prefer completely silent reefs',
          'Playing healthy reef sounds increases juvenile fish settlement on degraded reefs',
          'Snapping shrimp destroy coral polyps',
          'Underwater speakers stop ocean warming',
        ],
        correct_answer: 'Playing healthy reef sounds increases juvenile fish settlement on degraded reefs',
        explanation: 'Playing healthy reef sound recordings doubled juvenile fish settlement compared with silent sites.',
        points: 1,
      },
      {
        id: 'pr1-q2',
        test_id: 'mock-pte-reading-1',
        section_index: 0,
        question_number: 2,
        question_type: 'mcq',
        prompt: 'Why do bleached reefs fail to attract young fish larvae?',
        options: [
          'They become too noisy',
          'They lose their natural acoustic signals and become mostly silent',
          'They have no water current',
          'They attract too many predators',
        ],
        correct_answer: 'They lose their natural acoustic signals and become mostly silent',
        explanation: 'Bleached reefs fall largely silent, discouraging fish larvae from settling.',
        points: 1,
      },
      {
        id: 'pr1-q3',
        test_id: 'mock-pte-reading-1',
        section_index: 0,
        question_number: 3,
        question_type: 'mcq',
        prompt: 'How did increased fish settlement directly help new coral polyps?',
        options: [
          'By raising water temperature',
          'By accelerating algae removal and creating cleaner surfaces',
          'By producing loudspeaker vibrations',
          'By blocking sunlight from reaching the reef',
        ],
        correct_answer: 'By accelerating algae removal and creating cleaner surfaces',
        explanation: 'More fish accelerated algae removal and left cleaner surfaces for new coral polyps.',
        points: 1,
      },
      {
        id: 'pr1-q4',
        test_id: 'mock-pte-reading-1',
        section_index: 0,
        question_number: 4,
        question_type: 'mcq',
        prompt: 'How long did the controlled field trial take to double fish settlement?',
        options: ['Six days', 'Six weeks', 'Six months', 'Six years'],
        correct_answer: 'Six weeks',
        explanation: 'Fish settlement doubled within six weeks.',
        points: 1,
      },
      {
        id: 'pr1-q5',
        test_id: 'mock-pte-reading-1',
        section_index: 0,
        question_number: 5,
        question_type: 'mcq',
        prompt: 'Which word is closest in meaning to "degraded" as used in the passage?',
        options: ['Decorated', 'Damaged', 'Expanded', 'Measured'],
        correct_answer: 'Damaged',
        explanation: 'In ecology, "degraded" means damaged or reduced in environmental quality.',
        points: 1,
      },
      {
        id: 'pr1-q6',
        test_id: 'mock-pte-reading-1',
        section_index: 1,
        question_number: 6,
        question_type: 'mcq',
        prompt: 'Choose the correct academic collocation: "The research team ______ a comprehensive survey of postgraduate employability."',
        options: ['conducted', 'did make', 'invented', 'spoke'],
        correct_answer: 'conducted',
        explanation: '"Conduct a survey" is the standard academic collocation.',
        points: 1,
      },
      {
        id: 'pr1-q7',
        test_id: 'mock-pte-reading-1',
        section_index: 1,
        question_number: 7,
        question_type: 'mcq',
        prompt: 'Choose the grammatically correct sentence:',
        options: [
          'Neither the dean nor the professors was informed of the schedule change.',
          'Neither the dean nor the professors were informed of the schedule change.',
          'Neither the dean or the professors were informed of the schedule change.',
          'Neither the dean nor the professors has been informed of the schedule change.',
        ],
        correct_answer: 'Neither the dean nor the professors were informed of the schedule change.',
        explanation: 'With "neither...nor", the verb agrees with the closer subject ("professors" → "were").',
        points: 1,
      },
      {
        id: 'pr1-q8',
        test_id: 'mock-pte-reading-1',
        section_index: 1,
        question_number: 8,
        question_type: 'mcq',
        prompt: 'Select the best linking word: "Tuition costs vary significantly between regions; ______, students should compare living expenses before deciding."',
        options: ['consequently', 'although', 'despite', 'unless'],
        correct_answer: 'consequently',
        explanation: '"Consequently" properly introduces a logical result after a semicolon.',
        points: 1,
      },
      {
        id: 'pr1-q9',
        test_id: 'mock-pte-reading-1',
        section_index: 1,
        question_number: 9,
        question_type: 'mcq',
        prompt: 'Choose the best word: "Universities require applicants to submit ______ copies of their academic transcripts."',
        options: ['verified', 'verifying', 'verify', 'verification'],
        correct_answer: 'verified',
        explanation: 'The past participle adjective "verified" modifies "copies".',
        points: 1,
      },
      {
        id: 'pr1-q10',
        test_id: 'mock-pte-reading-1',
        section_index: 1,
        question_number: 10,
        question_type: 'fill_blank',
        prompt: 'Complete with one word: "Admission offers are always ______ to meeting the conditions listed in the letter." (Hint: s _ b _ e c t)',
        options: [],
        correct_answer: 'subject',
        explanation: '"Subject to" is the formal academic phrase meaning dependent upon.',
        points: 1,
      },
    ],
  },
  {
    id: 'mock-pte-listening-1',
    slug: 'pte-academic-listening-summary-practice-1',
    exam_type: 'PTE',
    category: 'Listening',
    title: 'PTE Academic Listening & Highlight Correct Summary — Practice Test 1',
    description:
      'PTE-style listening comprehension using built-in audio playback covering Highlight Correct Summary and Multiple Choice tasks.',
    instructions:
      'Play the lecture audio in each part and answer all 6 questions within 12 minutes. Scores are PENTA practice estimates (10–90 scale) only.',
    duration_minutes: 12,
    difficulty: 'Upper-Intermediate',
    is_published: true,
    is_sample: true,
    sort_order: 4,
    sections: [
      {
        title: 'Part 1: Lecture on Sleep and Memory Consolidation',
        subtitle: 'Questions 1–3',
        audio_script:
          'Many university students pull all-night study sessions before major examinations, believing extra waking hours will boost recall. Yet cognitive neuroscience demonstrates the opposite. During deep slow-wave sleep, the hippocampus replays newly learned facts and gradually transfers them to the neocortex for long-term storage. Equally important is REM sleep, which strengthens creative problem-solving by connecting new ideas with existing knowledge. Students who sleep seven to eight hours after studying outperform sleep-deprived peers on both factual recall and analytical reasoning tests by up to twenty-five percent.',
        passage: 'Use the audio player above to listen to the short university lecture, then answer Questions 1–3.',
      },
      {
        title: 'Part 2: Economics Briefing on Remote Work Trends',
        subtitle: 'Questions 4–6',
        audio_script:
          'Over the past five years, hybrid work arrangements have reshaped commercial real estate and commuter spending across major global cities. While downtown retail districts experienced lower mid-week foot traffic, suburban cafes, co-working spaces, and regional towns saw notable economic growth. Employers report that hybrid schedules widen their talent pool across borders, though managers must invest intentionally in structured onboarding so early-career graduates still receive informal coaching from experienced colleagues.',
        passage: 'Use the audio player above to listen to the economics briefing, then answer Questions 4–6.',
      },
    ],
    questions: [
      {
        id: 'pl1-q1',
        test_id: 'mock-pte-listening-1',
        section_index: 0,
        question_number: 1,
        question_type: 'mcq',
        prompt: 'Highlight Correct Summary: Which summary best represents the neuroscience lecture?',
        options: [
          'All-night study sessions improve factual recall by 25 percent.',
          'Both deep slow-wave sleep and REM sleep play distinct roles in consolidating memory and boosting exam performance.',
          'Only REM sleep matters for students preparing for factual exams.',
          'The neocortex erases newly learned information during slow-wave sleep.',
        ],
        correct_answer: 'Both deep slow-wave sleep and REM sleep play distinct roles in consolidating memory and boosting exam performance.',
        explanation: 'Both slow-wave sleep and REM sleep contribute to recall and analytical reasoning.',
        points: 1,
      },
      {
        id: 'pl1-q2',
        test_id: 'mock-pte-listening-1',
        section_index: 0,
        question_number: 2,
        question_type: 'mcq',
        prompt: 'Which brain structure replays newly learned facts during deep slow-wave sleep?',
        options: ['The cerebellum', 'The hippocampus', 'The brainstem', 'The optic nerve'],
        correct_answer: 'The hippocampus',
        explanation: 'The hippocampus replays newly learned facts during deep slow-wave sleep.',
        points: 1,
      },
      {
        id: 'pl1-q3',
        test_id: 'mock-pte-listening-1',
        section_index: 0,
        question_number: 3,
        question_type: 'mcq',
        prompt: 'What is the primary benefit of REM sleep mentioned in the lecture?',
        options: [
          'Increasing physical stamina',
          'Strengthening creative problem-solving by connecting new and existing knowledge',
          'Shortening the hours of sleep required',
          'Replacing the need to attend lectures',
        ],
        correct_answer: 'Strengthening creative problem-solving by connecting new and existing knowledge',
        explanation: 'REM sleep strengthens creative problem-solving by connecting new ideas with existing knowledge.',
        points: 1,
      },
      {
        id: 'pl1-q4',
        test_id: 'mock-pte-listening-1',
        section_index: 1,
        question_number: 4,
        question_type: 'mcq',
        prompt: 'Highlight Correct Summary: Which statement best summarises the economics briefing?',
        options: [
          'Remote work has eliminated all suburban businesses.',
          'Hybrid work shifted economic activity toward suburban areas and widened hiring pools, but requires intentional onboarding for new graduates.',
          'Employers refuse to hire graduates remotely due to real estate costs.',
          'Downtown retail districts doubled their mid-week traffic.',
        ],
        correct_answer:
          'Hybrid work shifted economic activity toward suburban areas and widened hiring pools, but requires intentional onboarding for new graduates.',
        explanation: 'The briefing balances suburban growth and wider hiring pools with the need for structured onboarding.',
        points: 1,
      },
      {
        id: 'pl1-q5',
        test_id: 'mock-pte-listening-1',
        section_index: 1,
        question_number: 5,
        question_type: 'mcq',
        prompt: 'Which areas experienced notable economic growth under hybrid work schedules?',
        options: [
          'Only international airports',
          'Suburban cafes, co-working spaces and regional towns',
          'Downtown parking garages',
          'Print newspaper publishers',
        ],
        correct_answer: 'Suburban cafes, co-working spaces and regional towns',
        explanation: 'The speaker names suburban cafes, co-working spaces and regional towns.',
        points: 1,
      },
      {
        id: 'pl1-q6',
        test_id: 'mock-pte-listening-1',
        section_index: 1,
        question_number: 6,
        question_type: 'mcq',
        prompt: 'Why must managers invest in structured onboarding for hybrid teams?',
        options: [
          'To increase downtown rent',
          'So early-career graduates still receive informal coaching from experienced colleagues',
          'To replace digital communication tools',
          'To shorten business hours',
        ],
        correct_answer: 'So early-career graduates still receive informal coaching from experienced colleagues',
        explanation: 'Structured onboarding ensures early-career graduates still receive coaching from experienced colleagues.',
        points: 1,
      },
    ],
  },
];
