-- Replace single generic Engineering box with individual Engineering disciplines
-- Non-destructive: unpublishes the generic 'engineering' row and upserts 8 individual Engineering fields.

UPDATE public.courses
SET is_published = false
WHERE slug = 'engineering';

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
  (
    'mechanical-engineering',
    'Mechanical Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['Germany', 'United Kingdom', 'United States', 'Canada', 'Australia'],
    'Thermodynamics, automotive design, energy systems and precision manufacturing.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3862632/pexels-photo-3862632.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Mechanical Engineering covers mechanics, thermodynamics, CAD/CAM, energy systems, automotive engineering and advanced manufacturing across leading international engineering faculties.',
      'entry_requirements', 'Strong background in Mathematics and Physics (FSc Pre-Engineering / A-Levels for UG, or a relevant BSc/BE degree for MSc/MEng), plus IELTS or PTE Academic.',
      'career_paths', jsonb_build_array('Mechanical Design Engineer', 'Automotive & EV Systems Engineer', 'Energy & HVAC Engineer', 'Manufacturing Specialist')
    ),
    'cog',
    3,
    true,
    false
  ),
  (
    'electrical-engineering',
    'Electrical & Electronics Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['Germany', 'United Kingdom', 'United States', 'Canada', 'Australia'],
    'Power grids, semiconductors, embedded systems, telecommunications and renewable energy.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Electrical & Electronics Engineering prepares graduates to design power networks, embedded electronics, VLSI chips, renewable energy grids and modern communication systems.',
      'entry_requirements', 'Mathematics and Physics at HSSC / A-Level for undergraduate entry, or an accredited Electrical/Electronics degree for postgraduate entry, plus English proficiency.',
      'career_paths', jsonb_build_array('Power Systems Engineer', 'Embedded Hardware Engineer', 'VLSI & Semiconductor Engineer', 'Renewable Grid Specialist')
    ),
    'cog',
    4,
    true,
    false
  ),
  (
    'civil-engineering',
    'Civil & Structural Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Australia', 'Canada', 'Germany', 'New Zealand'],
    'Bridges, resilient cities, structural design, water systems and sustainable infrastructure.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/159306/construction-site-build-construction-work-159306.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Civil & Structural Engineering focuses on designing safe bridges, high-rise structures, transport networks, geotechnical foundations and climate-resilient urban water systems.',
      'entry_requirements', 'Strong Mathematics and Physics credentials (FSc Pre-Engineering / A-Levels for UG, or BE/BSc Civil Engineering for MSc), plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Structural Engineer', 'Infrastructure Project Manager', 'Geotechnical Consultant', 'Water Resources Engineer')
    ),
    'cog',
    5,
    true,
    false
  ),
  (
    'software-engineering',
    'Software Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United States', 'United Kingdom', 'Canada', 'Germany', 'Australia'],
    'Large-scale software architecture, distributed cloud systems, testing and product engineering.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Software Engineering combines engineering rigour with modern software design — covering system architecture, cloud DevOps, security, quality assurance and scalable web & mobile platforms.',
      'entry_requirements', 'Mathematics or Computing background for undergraduate entry, or a relevant Computing/Engineering degree for postgraduate study, plus IELTS or PTE.',
      'career_paths', jsonb_build_array('Full-Stack Software Engineer', 'Cloud Systems Architect', 'Site Reliability Engineer', 'Technical Product Lead')
    ),
    'cog',
    6,
    true,
    false
  ),
  (
    'aerospace-engineering',
    'Aerospace Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'United States', 'Germany', 'Europe', 'Australia'],
    'Aerodynamics, propulsion, aircraft structures, avionics and space systems design.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Aerospace Engineering blends flight mechanics, computational fluid dynamics, jet and electric propulsion, lightweight composites and autonomous avionics systems.',
      'entry_requirements', 'High grades in Mathematics and Physics for undergraduate degrees, or Mechanical/Aerospace Engineering bachelor''s degree for MSc entry.',
      'career_paths', jsonb_build_array('Aerodynamics Engineer', 'Propulsion & Avionics Specialist', 'Flight Systems Engineer', 'Spacecraft Structures Analyst')
    ),
    'cog',
    7,
    true,
    false
  ),
  (
    'chemical-engineering',
    'Chemical & Process Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'Germany', 'Canada', 'United States', 'Australia'],
    'Clean energy, pharmaceuticals, sustainable materials and industrial process design.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/2280571/pexels-photo-2280571.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Chemical & Process Engineering applies chemistry, physics and process modelling to clean hydrogen, pharmaceuticals, food processing, carbon capture and advanced polymers.',
      'entry_requirements', 'Mathematics, Chemistry and Physics for undergraduate entry, or a Chemical/Process Engineering bachelor''s degree for postgraduate programmes.',
      'career_paths', jsonb_build_array('Process Design Engineer', 'Clean Energy & Sustainability Engineer', 'Pharmaceutical Production Engineer', 'Materials Researcher')
    ),
    'cog',
    8,
    true,
    false
  ),
  (
    'mechatronics-robotics',
    'Mechatronics & Robotics',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['Germany', 'United Kingdom', 'United States', 'Canada', 'Australia'],
    'Autonomous robots, intelligent sensors, industrial automation and control engineering.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Mechatronics & Robotics unites mechanical design, electronics, embedded AI and control theory to build autonomous vehicles, surgical robots and smart industrial factories.',
      'entry_requirements', 'Mathematics and Physics for undergraduate entry, or Mechanical/Electrical/Mechatronics/CS background for postgraduate study.',
      'career_paths', jsonb_build_array('Robotics Systems Engineer', 'Industrial Automation Specialist', 'Autonomous Vehicle Engineer', 'Control Systems Designer')
    ),
    'cog',
    9,
    true,
    false
  ),
  (
    'biomedical-engineering',
    'Biomedical Engineering',
    'Engineering',
    'Undergraduate & Postgraduate',
    '3–4 yrs (UG) / 1–2 yrs (PG)',
    ARRAY['United Kingdom', 'United States', 'Germany', 'Australia', 'Canada'],
    'Medical devices, clinical imaging, prosthetics, biomaterials and healthcare innovation.',
    jsonb_build_object(
      'image_url', 'https://images.pexels.com/photos/3825586/pexels-photo-3825586.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'overview', 'Biomedical Engineering applies engineering innovation to medicine — spanning wearable diagnostics, medical imaging, neural prosthetics, tissue engineering and hospital technology.',
      'entry_requirements', 'Strong sciences (Mathematics, Physics and/or Biology) for UG entry, or an Engineering/Life Sciences bachelor''s degree for MSc entry.',
      'career_paths', jsonb_build_array('Medical Device Engineer', 'Clinical Imaging Specialist', 'Biomechanics & Prosthetics Designer', 'Healthcare Technology Analyst')
    ),
    'cog',
    10,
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
