-- Replace single generic Business, Social Sciences, and Health boxes with individual specialisations
-- Non-destructive: unpublishes the generic 'social-sciences' and 'medicine-health-sciences' rows
-- and upserts 18 individual disciplines (6 Business, 6 Social Sciences, 6 Health) with curated photos.

UPDATE public.courses
SET is_published = false
WHERE slug IN ('social-sciences', 'medicine-health-sciences');

INSERT INTO public.courses (
  slug,
  name,
  field,
  study_level,
  duration,
  destinations,
  description,
  content,
  icon,
  sort_order,
  is_published,
  is_sample
)
VALUES
  -- ─── BUSINESS (6) ─────────────────────────────────────────────────────────────────────────────
  (
    'business-administration',
    'Business Administration & Management',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (BBA) / 1–2 yrs (MBA/MSc)',
    ARRAY['United Kingdom', 'United States', 'Canada', 'Australia', 'Europe'],
    'Corporate strategy, operations, organisational leadership and global management.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Business Administration & Management builds core expertise in strategic decision-making, corporate governance, operations and leadership across international business schools.',
      'entry_requirements', 'HSSC / A-Levels for BBA or a recognised bachelor''s degree (plus optional work experience for MBA), along with IELTS or PTE Academic.',
      'career_paths', jsonb_build_array('Management Consultant', 'Operations Manager', 'Corporate Strategist', 'Business Development Lead')
    ),
    'briefcase',
    20,
    true,
    false
  ),
  (
    'accounting-finance',
    'Accounting & Finance',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Europe'],
    'Corporate finance, investment analysis, auditing, financial reporting and FinTech.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Accounting & Finance programmes often offer professional exemptions (ACCA, ICAEW, CFA alignment) alongside quantitative training in capital markets, risk and financial strategy.',
      'entry_requirements', 'Strong Mathematics/Commerce background for undergraduate entry, or a relevant bachelor''s degree for MSc Finance/Accounting, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Financial Analyst', 'Investment Banker', 'Chartered Accountant', 'Risk & Audit Specialist')
    ),
    'briefcase',
    21,
    true,
    false
  ),
  (
    'marketing-digital-strategy',
    'Marketing & Digital Strategy',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Europe'],
    'Brand positioning, consumer analytics, digital growth and global campaign strategy.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Marketing & Digital Strategy combines creative brand storytelling with data-driven marketing analytics, consumer behaviour, e-commerce and multi-channel growth.',
      'entry_requirements', 'HSSC / A-Levels for UG entry, or any recognised bachelor''s degree for MSc Marketing, plus English proficiency.',
      'career_paths', jsonb_build_array('Digital Marketing Manager', 'Brand Strategist', 'Growth & Analytics Lead', 'Market Research Consultant')
    ),
    'briefcase',
    22,
    true,
    false
  ),
  (
    'international-business',
    'International Business & Trade',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Germany', 'Canada', 'Australia', 'Europe'],
    'Cross-border commerce, multinational strategy, global markets and trade economics.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/373912/pexels-photo-373912.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'International Business prepares graduates to manage multinational operations, navigate global trade regulations and scale businesses across Europe, Asia, North America and MENA.',
      'entry_requirements', 'HSSC / A-Levels for UG entry, or a recognised undergraduate degree for MSc International Business, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('International Trade Manager', 'Global Expansion Strategist', 'Export Operations Director', 'Multinational Account Lead')
    ),
    'briefcase',
    23,
    true,
    false
  ),
  (
    'supply-chain-logistics',
    'Supply Chain & Logistics Management',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['Germany', 'United Kingdom', 'Canada', 'Australia', 'United States'],
    'Global procurement, operations analytics, freight networks and sustainable logistics.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/906494/pexels-photo-906494.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Supply Chain & Logistics Management equips students with ERP analytics, inventory optimisation, procurement strategy and resilient global distribution design.',
      'entry_requirements', 'HSSC / A-Levels for UG or a Business/Engineering/Quantitative degree for postgraduate study, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Supply Chain Manager', 'Procurement Strategist', 'Operations Analyst', 'Global Logistics Director')
    ),
    'briefcase',
    24,
    true,
    false
  ),
  (
    'entrepreneurship-innovation',
    'Entrepreneurship & Innovation',
    'Business',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United States', 'United Kingdom', 'Canada', 'Europe', 'Australia'],
    'Venture creation, startup finance, product innovation and scaling new enterprises.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Entrepreneurship & Innovation blends venture labs, pitch coaching, venture capital fundamentals and innovation management for founders and corporate intrapreneurs.',
      'entry_requirements', 'HSSC / A-Levels for UG or a recognised bachelor''s degree for postgraduate entry, plus IELTS or PTE Academic.',
      'career_paths', jsonb_build_array('Startup Founder', 'Venture Capital Analyst', 'Innovation Manager', 'Product Strategy Lead')
    ),
    'briefcase',
    25,
    true,
    false
  ),

  -- ─── SOCIAL SCIENCES (6) ──────────────────────────────────────────────────────────────────────
  (
    'psychology',
    'Psychology',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Europe'],
    'Clinical, cognitive, developmental and organisational psychology with research methods.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Psychology explores human behaviour, neuroscience, mental health and workplace dynamics — with accredited BPS/APA-aligned pathways for clinical or organisational careers.',
      'entry_requirements', 'HSSC / A-Levels for BSc Psychology, or a relevant degree (or conversion MSc) for postgraduate entry, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Clinical Psychology Pathway', 'Organisational Psychologist', 'Behavioural Researcher', 'Counselling Specialist')
    ),
    'users',
    30,
    true,
    false
  ),
  (
    'international-relations',
    'International Relations & Diplomacy',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Europe', 'United States', 'Canada', 'Australia'],
    'Global governance, foreign policy, security studies and international diplomacy.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'International Relations examines geopolitics, international institutions, conflict resolution, human rights and diplomatic strategy across global policy hubs.',
      'entry_requirements', 'Strong humanities or social science grades for UG, or a relevant bachelor''s degree for MA/MSc International Relations, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Policy Analyst', 'Diplomatic & Foreign Service', 'International NGO Programme Officer', 'Geopolitical Risk Consultant')
    ),
    'users',
    31,
    true,
    false
  ),
  (
    'economics-public-policy',
    'Economics & Public Policy',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'United States', 'Germany', 'Canada', 'Australia'],
    'Macroeconomics, econometrics, development policy and global market analysis.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/210607/pexels-photo-210607.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Economics & Public Policy develops rigorous quantitative modelling, policy evaluation and economic strategy skills valued by central banks, consultancies and global institutions.',
      'entry_requirements', 'Strong Mathematics background for BSc Economics, or Economics/Quantitative degree for MSc/MPP, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Economist', 'Public Policy Advisor', 'Economic Consultant', 'Development Finance Analyst')
    ),
    'users',
    32,
    true,
    false
  ),
  (
    'sociology-social-work',
    'Sociology & Social Work',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'New Zealand', 'Europe'],
    'Social research, community welfare, youth support and accredited social work practice.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/1438072/pexels-photo-1438072.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Sociology & Social Work programmes combine qualitative research with supervised field placements supporting families, communities and public welfare systems.',
      'entry_requirements', 'HSSC / A-Levels for UG entry, or a relevant degree for MSW (Master of Social Work), plus required IELTS/PTE scores.',
      'career_paths', jsonb_build_array('Accredited Social Worker', 'Community Development Manager', 'Social Policy Researcher', 'NGO Programme Director')
    ),
    'users',
    33,
    true,
    false
  ),
  (
    'law-legal-studies',
    'Law & Legal Studies (LLB / LLM)',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (LLB) / 1 yr (LLM)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Europe'],
    'Corporate law, international arbitration, human rights and global legal practice.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/5668473/pexels-photo-5668473.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'International LLB and LLM degrees develop legal reasoning, moot court advocacy and specialisation in commercial, technology, maritime or international human rights law.',
      'entry_requirements', 'Strong academic profile for LLB (LNAT at select UK universities) or a qualifying law degree for LLM, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Corporate Legal Counsel', 'International Arbitrator', 'Barrister / Solicitor Pathway', 'Compliance & Regulatory Advisor')
    ),
    'users',
    34,
    true,
    false
  ),
  (
    'media-communication',
    'Media, Journalism & Communication',
    'Social Sciences',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'United States', 'Australia', 'Canada', 'Europe'],
    'Digital journalism, broadcast production, public relations and strategic communications.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/2510428/pexels-photo-2510428.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Media & Communication blends newsroom production, digital media strategy, documentary filmmaking and global public relations.',
      'entry_requirements', 'HSSC / A-Levels for UG or a recognised bachelor''s degree for MA Media/Journalism, plus strong English proficiency.',
      'career_paths', jsonb_build_array('Broadcast & Digital Journalist', 'Public Relations Director', 'Media Producer', 'Corporate Communications Strategist')
    ),
    'users',
    35,
    true,
    false
  ),

  -- ─── HEALTH (6) ───────────────────────────────────────────────────────────────────────────────
  (
    'medicine-mbbs-md',
    'Medicine (MBBS / MD)',
    'Health',
    'Undergraduate & Postgraduate',
    '5–6 yrs (UG) / 4 yrs (Graduate Entry)',
    ARRAY['United Kingdom', 'Australia', 'Europe', 'Other Destinations'],
    'Clinical medical training, diagnostics, hospital rotations and global licensing pathways.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/40568/medical-appointment-doctor-healthcare-40568.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'International MBBS and MD programmes deliver structured preclinical sciences and supervised teaching-hospital rotations aligned with global medical councils.',
      'entry_requirements', 'Top grades in Biology and Chemistry (FSc Pre-Medical / A-Levels), plus entrance exams where required (UCAT, GAMSAT or university tests) and high IELTS.',
      'career_paths', jsonb_build_array('Medical Doctor', 'Hospital Resident / Specialist', 'Clinical Researcher', 'Academic Physician')
    ),
    'heart-pulse',
    40,
    true,
    false
  ),
  (
    'nursing-midwifery',
    'Nursing & Midwifery',
    'Health',
    'Undergraduate & Postgraduate',
    '3–4 yrs (BSN) / 2 yrs (Graduate Entry)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'New Zealand', 'United States'],
    'Clinical nursing care, hospital placements, acute medicine and global registration paths.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Accredited Nursing & Midwifery degrees combine simulation labs with supervised clinical hospital placements preparing graduates for international nursing boards.',
      'entry_requirements', 'Biology/Science credentials for UG entry, or a relevant degree for pre-registration MSc Nursing, plus required IELTS/OET scores.',
      'career_paths', jsonb_build_array('Registered Nurse (RN)', 'Critical Care & ICU Nurse', 'Midwifery Practitioner', 'Clinical Nurse Educator')
    ),
    'heart-pulse',
    41,
    true,
    false
  ),
  (
    'public-health',
    'Public Health (MPH)',
    'Health',
    'Undergraduate & Postgraduate',
    '3 yrs (UG) / 1–2 yrs (MPH)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Europe'],
    'Epidemiology, global health policy, biostatistics and healthcare systems leadership.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3938022/pexels-photo-3938022.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Public Health programmes train healthcare professionals and graduates in epidemiology, preventive medicine, global health programmes and hospital administration.',
      'entry_requirements', 'Science/Health background for UG, or MBBS/BDS/BS Allied Health/Social Sciences for MPH, plus IELTS or PTE Academic.',
      'career_paths', jsonb_build_array('Epidemiologist', 'Global Health Advisor (WHO / NGOs)', 'Health Policy Director', 'Hospital Operations Manager')
    ),
    'heart-pulse',
    42,
    true,
    false
  ),
  (
    'pharmacy-pharmaceutical-sciences',
    'Pharmacy & Pharmaceutical Sciences',
    'Health',
    'Undergraduate & Postgraduate',
    '4 yrs (MPharm/BPharm) / 1–2 yrs (MSc)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'United States', 'Germany'],
    'Pharmacology, drug discovery, clinical pharmacy practice and regulatory sciences.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Pharmacy & Pharmaceutical Sciences covers medicinal chemistry, biopharmaceutics, clinical patient safety and pharmaceutical R&D across leading life-science hubs.',
      'entry_requirements', 'Chemistry and Biology at HSSC / A-Level for UG, or Pharm-D / BSc Chemistry/Biology for postgraduate entry, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Clinical Pharmacist', 'Pharmaceutical R&D Scientist', 'Regulatory Affairs Specialist', 'Clinical Trials Manager')
    ),
    'heart-pulse',
    43,
    true,
    false
  ),
  (
    'physiotherapy-rehabilitation',
    'Physiotherapy & Rehabilitation',
    'Health',
    'Undergraduate & Postgraduate',
    '3–4 yrs (BSc) / 2 yrs (MSc Pre-Reg)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'New Zealand', 'Europe'],
    'Musculoskeletal therapy, sports rehabilitation, neurology and clinical movement science.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/4506109/pexels-photo-4506109.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Physiotherapy degrees integrate anatomy, biomechanics and hands-on hospital and sports-clinic placements leading to professional physiotherapy registration.',
      'entry_requirements', 'Biology/Pre-Medical background for UG, or DPT / Sports Science / Life Sciences bachelor''s degree for MSc entry, plus IELTS.',
      'career_paths', jsonb_build_array('Clinical Physiotherapist', 'Sports Rehabilitation Specialist', 'Neurological Rehab Therapist', 'Orthopaedic Care Practitioner')
    ),
    'heart-pulse',
    44,
    true,
    false
  ),
  (
    'dentistry-oral-health',
    'Dentistry & Oral Health',
    'Health',
    'Undergraduate & Postgraduate',
    '5 yrs (BDS/DDS) / 1–3 yrs (MSc)',
    ARRAY['United Kingdom', 'Australia', 'Europe', 'Canada', 'Other Destinations'],
    'Dental surgery, orthodontics, restorative dentistry and clinical oral diagnostics.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Dentistry & Oral Health combines dental simulation labs, digital imaging and supervised patient care — plus MSc specialisations for qualified BDS graduates.',
      'entry_requirements', 'High grades in Biology and Chemistry for BDS (plus UCAT where applicable), or BDS degree for postgraduate MSc Dentistry, plus IELTS.',
      'career_paths', jsonb_build_array('Dental Surgeon', 'Orthodontics & Restorative Specialist', 'Oral Health Researcher', 'Clinical Dental Educator')
    ),
    'heart-pulse',
    45,
    true,
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  field = EXCLUDED.field,
  study_level = EXCLUDED.study_level,
  duration = EXCLUDED.duration,
  destinations = EXCLUDED.destinations,
  description = EXCLUDED.description,
  content = EXCLUDED.content,
  sort_order = EXCLUDED.sort_order,
  is_published = EXCLUDED.is_published;
