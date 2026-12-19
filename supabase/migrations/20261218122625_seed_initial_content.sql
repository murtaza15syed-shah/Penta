/*
# Seed initial PENTA content

1. Plain-English summary
Populates the website's starting content: site settings (no contact details
prefilled, WhatsApp empty so WhatsApp buttons hide until configured),
all homepage sections with editable copy, the announcement ticker (OFF,
message preserved), eight sample study destinations, popular study fields
(courses), the seven PENTA services, and a sample student story (hidden
until real ones are provided).

2. Tables modified (data only)
- `site_settings`: singleton with defaults; no real contact info invented.
- `homepage_sections`: hero, destinations, why, services, universities,
  courses, scholarships, how, stories, ai_corner, cta — in display order.
- `website_ticker`: disabled by default, sample message saved.
- `destinations`: 8 rows, all marked is_sample = true so the admin knows
  they are sample content to replace.
- `courses`: 8 popular study fields, sample-flagged.
- `services`: 7 services with icons and honest, non-guaranteeing copy.
- `testimonials`: 1 hidden sample row (never shown to public by default).

3. Security changes
- None (data-only migration; RLS from previous migration still applies).

4. Important notes
- Idempotent: rows are matched on stable natural keys (section_key, slug);
  re-running does not duplicate.
- No fake claims: hero/section copy describes PENTA generically; no years
  of experience, partners, or success rates.
- Hero uses a royalty-free Pexels stock photo URL as placeholder.
*/

-- site settings singleton
INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ticker singleton: OFF, sample message preserved
INSERT INTO website_ticker (id, message)
VALUES (1, 'Applications are now open for the September 2027 intake! Contact our consultants today.')
ON CONFLICT (id) DO NOTHING;

-- homepage sections
INSERT INTO homepage_sections (section_key, title, content, sort_order, is_visible) VALUES
('hero', 'Hero', '{
  "headline": "Your Future Has No Borders.",
  "subtext": "Explore international education opportunities and take the next step towards your global future with PENTA Foreign Education.",
  "primary_button_label": "Chat With Our Consultants",
  "primary_button_link": "whatsapp",
  "secondary_button_label": "Explore Destinations",
  "secondary_button_link": "/destinations",
  "image_url": "https://images.pexels.com/photos/39192316/pexels-photo-39192316.jpeg?auto=compress&cs=tinysrgb&w=1920",
  "overlay_opacity": 60
}'::jsonb, 1, true),
('destinations', 'Study Destinations', '{
  "heading": "Explore Study Destinations",
  "subtext": "Discover the countries where students from Pakistan are building their international education journeys.",
  "link_label": "View All Destinations",
  "link_href": "/destinations"
}'::jsonb, 2, true),
('why', 'Why Choose PENTA?', '{
  "heading": "Why Choose PENTA?",
  "subtext": "Personal guidance at every step of your study-abroad journey.",
  "items": [
    { "icon": "compass", "title": "Study Abroad Guidance", "description": "Honest, up-to-date advice on studying abroad from consultants who listen to your goals." },
    { "icon": "building-2", "title": "University Selection", "description": "Help finding universities that match your profile, budget and ambitions." },
    { "icon": "book-open", "title": "Course Selection", "description": "Guidance on programmes and fields that fit your strengths and career plans." },
    { "icon": "file-text", "title": "Admission Application Support", "description": "Step-by-step help preparing strong, complete admission applications." },
    { "icon": "stamp", "title": "Visa Guidance", "description": "Clear, practical guidance on student visa requirements and documentation." },
    { "icon": "heart-handshake", "title": "Personalized Student Counselling", "description": "One-to-one counselling focused on you, your future and the questions your family cares about." }
  ]
}'::jsonb, 3, true),
('services', 'Our Services', '{
  "heading": "Our Services",
  "subtext": "Support for every stage of your international education journey.",
  "link_label": "See All Services",
  "link_href": "/services"
}'::jsonb, 4, true),
('universities', 'Popular Universities', '{
  "heading": "Popular Universities",
  "subtext": "A selection of universities our students ask about. Talk to a consultant for guidance on where you could apply.",
  "note": "Featured listings are for information only and do not imply a partnership with PENTA.",
  "link_label": "Browse All Universities",
  "link_href": "/universities"
}'::jsonb, 5, true),
('courses', 'Popular Courses', '{
  "heading": "Popular Courses",
  "subtext": "Fields of study in demand among international students.",
  "link_label": "Explore All Courses",
  "link_href": "/courses"
}'::jsonb, 6, true),
('scholarships', 'Scholarships', '{
  "heading": "Scholarship Highlights",
  "subtext": "An introduction to scholarship opportunities. Availability and eligibility are always subject to official university requirements.",
  "link_label": "View All Scholarships",
  "link_href": "/scholarships"
}'::jsonb, 7, true),
('how', 'How It Works', '{
  "heading": "How It Works",
  "subtext": "Your journey with PENTA, step by step.",
  "steps": [
    { "title": "Contact PENTA", "description": "Reach us on WhatsApp to start the conversation." },
    { "title": "Discuss Your Goals", "description": "Talk through your education goals with a consultant." },
    { "title": "Explore Destinations & Universities", "description": "Discover suitable countries, universities and courses." },
    { "title": "Admission Application Guidance", "description": "Get guidance preparing and submitting applications." },
    { "title": "Visa Guidance", "description": "Understand visa requirements and documentation." },
    { "title": "Prepare For Your Journey", "description": "Get ready for your international education journey." }
  ]
}'::jsonb, 8, true),
('stories', 'Student Success Stories', '{
  "heading": "Student Success Stories",
  "subtext": "Real experiences from students we have guided. New stories are added as they are approved and published."
}'::jsonb, 9, true),
('ai_corner', 'AI Student Corner', '{
  "heading": "AI Student Corner",
  "subtext": "Free practice tools and an AI assistant to help you prepare — while your consultant guides your personal journey.",
  "items": [
    { "icon": "headphones", "title": "IELTS Mock Tests", "description": "Practice listening, reading, writing and speaking with timed exercises and estimated feedback.", "href": "/student-corner/ielts" },
    { "icon": "mic", "title": "PTE Mock Tests", "description": "Practice PTE-style tasks with automated feedback. Practice estimates only.", "href": "/student-corner/pte" },
    { "icon": "bot", "title": "AI Study Abroad Assistant", "description": "Ask general questions about destinations, courses, scholarships and preparation.", "href": "/student-corner/assistant" }
  ]
}'::jsonb, 10, true),
('cta', 'Final Call To Action', '{
  "heading": "Start Your Journey With PENTA.",
  "subtext": "Speak with a PENTA consultant and take the first step towards your international education.",
  "button_label": "Chat With Our Consultants",
  "button_link": "whatsapp"
}'::jsonb, 11, true)
ON CONFLICT (section_key) DO NOTHING;

-- sample destinations
INSERT INTO destinations (slug, name, flag_emoji, short_description, intro, content, sort_order, is_sample) VALUES
('united-kingdom', 'United Kingdom', '🇬🇧',
 'World-renowned universities and one-year master''s degrees in a historic, English-speaking environment.',
 'The United Kingdom is home to some of the world''s oldest and most respected universities, offering globally recognised degrees — often in shorter timeframes than elsewhere.',
 '{"why_study": ["Globally respected qualifications", "Wide range of scholarship options", "Multicultural student communities", "Post-study work opportunities for graduates"], "note": "Sample content — replace with verified information."}'::jsonb, 1, true),
('united-states', 'United States', '🇺🇸',
 'Flexible programmes, leading research universities and unmatched campus diversity.',
 'The United States offers exceptional academic flexibility, from liberal arts colleges to major research universities, with opportunities across every field of study.',
 '{"why_study": ["Flexible academic programmes", "Leading research opportunities", "Diverse campus communities", "Extensive financial aid at some institutions"], "note": "Sample content — replace with verified information."}'::jsonb, 2, true),
('canada', 'Canada', '🇨🇦',
 'Welcoming communities, quality education and clear pathways for international graduates.',
 'Canada is known for its friendly, safe and multicultural society, with universities and colleges that are respected worldwide.',
 '{"why_study": ["Welcoming, safe environment", "Quality education at reasonable cost", "Work opportunities during study", "Clear post-graduation pathways"], "note": "Sample content — replace with verified information."}'::jsonb, 3, true),
('australia', 'Australia', '🇦🇺',
 'Top-ranked universities, vibrant cities and strong support for international students.',
 'Australia combines world-class education with an outstanding lifestyle, and its universities welcome students from all over the world.',
 '{"why_study": ["Globally ranked universities", "Strong student support services", "Work rights for students", "Beautiful, diverse environment"], "note": "Sample content — replace with verified information."}'::jsonb, 4, true),
('europe', 'Europe', '🇪🇺',
 'Diverse countries, centuries-old universities and programmes across many languages.',
 'Europe offers extraordinary variety — from technical institutes to classical universities — with options across many countries and cultures.',
 '{"why_study": ["Wide choice of countries and cultures", "Many English-taught programmes", "Rich history and travel opportunities", "Range of tuition levels"], "note": "Sample content — replace with verified information."}'::jsonb, 5, true),
('germany', 'Germany', '🇩🇪',
 'Engineering excellence and low or no tuition fees at public universities.',
 'Germany is a leader in engineering, manufacturing and applied sciences, with public universities that charge little or no tuition.',
 '{"why_study": ["Low or no tuition at public universities", "Strong engineering and applied sciences", "Industry-linked study programmes", "Large international community"], "note": "Sample content — replace with verified information."}'::jsonb, 6, true),
('new-zealand', 'New Zealand', '🇳🇿',
 'Supportive universities, stunning landscapes and a relaxed, friendly culture.',
 'New Zealand offers quality education in a safe, welcoming environment with a strong focus on practical skills and innovation.',
 '{"why_study": ["Supportive learning environment", "Safe and friendly society", "Practical, innovative teaching", "Outdoor lifestyle"], "note": "Sample content — replace with verified information."}'::jsonb, 7, true),
('other-destinations', 'Other Destinations', '🌍',
 'Ireland, Malaysia, Türkiye, and more — ask a consultant about the full range of options.',
 'Beyond the most popular destinations, PENTA can guide you towards other countries that may suit your goals and budget.',
 '{"why_study": ["More options to match your budget", "Emerging study destinations", "Unique programme strengths", "Ask a consultant for guidance"], "note": "Sample content — replace with verified information."}'::jsonb, 8, true)
ON CONFLICT (slug) DO NOTHING;

-- popular study fields
INSERT INTO courses (slug, name, field, description, icon, sort_order, is_sample) VALUES
('computer-science', 'Computer Science', 'Computing', 'From programming and data to cybersecurity, computing graduates are in demand worldwide.', 'laptop', 1, true),
('business-administration', 'Business Administration', 'Business', 'Learn how organisations run — strategy, finance, marketing and leadership.', 'briefcase', 2, true),
('engineering', 'Engineering', 'Engineering', 'Mechanical, electrical, civil and more — build the systems the world runs on.', 'cog', 3, true),
('medicine-health-sciences', 'Medicine & Health Sciences', 'Health', 'Programmes across medicine, nursing, public health and allied health fields.', 'heart-pulse', 4, true),
('artificial-intelligence', 'Artificial Intelligence', 'Computing', 'Machine learning, robotics and data science at the frontier of technology.', 'brain-circuit', 5, true),
('information-technology', 'Information Technology', 'Computing', 'Networks, cloud, systems and support — the backbone of modern organisations.', 'server', 6, true),
('social-sciences', 'Social Sciences', 'Social Sciences', 'Psychology, sociology, international relations and understanding people and society.', 'users', 7, true),
('other-fields', 'Other Fields', 'General', 'Many more fields are available — ask a consultant about your area of interest.', 'library', 8, true)
ON CONFLICT (slug) DO NOTHING;

-- services
INSERT INTO services (slug, title, icon, short_description, content, sort_order) VALUES
('study-abroad-counselling', 'Study Abroad Counselling', 'compass',
 'One-to-one guidance on your study-abroad options, based on your goals and circumstances.',
 '{"expect": "An honest conversation about your options — destinations, budgets, timelines and what you want to achieve.", "how_we_help": "Your PENTA consultant listens first, then helps you build a realistic plan for studying abroad. No guarantees — just clear, personal guidance.", "note": "Sample content — replace with verified information."}'::jsonb, 1),
('university-selection', 'University Selection', 'building-2',
 'Help finding universities that genuinely fit your profile, budget and ambitions.',
 '{"expect": "A shortlist of universities matched to your academics, budget and preferences.", "how_we_help": "We compare programmes, locations and costs with you, so you can apply with confidence. Final admission decisions always rest with the universities.", "note": "Sample content — replace with verified information."}'::jsonb, 2),
('course-selection', 'Course Selection', 'book-open',
 'Guidance on programmes and fields that fit your strengths and career plans.',
 '{"expect": "Clear explanations of courses, entry requirements and where they can lead.", "how_we_help": "We help you understand the differences between programmes and choose the one that fits your future plans.", "note": "Sample content — replace with verified information."}'::jsonb, 3),
('admission-application-assistance', 'Admission Application Assistance', 'file-text',
 'Step-by-step help preparing strong, complete admission applications.',
 '{"expect": "Support with documents, forms and deadlines so your application is complete and on time.", "how_we_help": "We guide you through each application requirement. Universities make all admission decisions.", "note": "Sample content — replace with verified information."}'::jsonb, 4),
('scholarship-guidance', 'Scholarship Guidance', 'award',
 'Understanding scholarship options and what they require.',
 '{"expect": "An overview of scholarships relevant to your profile and how to apply for them.", "how_we_help": "We help you understand eligibility rules and deadlines. Scholarship awards are decided by the institutions offering them.", "note": "Sample content — replace with verified information."}'::jsonb, 5),
('visa-guidance', 'Visa Guidance', 'stamp',
 'Clear, practical guidance on student visa requirements and documentation.',
 '{"expect": "A clear explanation of the visa process, documents and preparation for your destination.", "how_we_help": "We help you prepare your visa application file. All visa decisions are made by the relevant authorities.", "note": "Sample content — replace with verified information."}'::jsonb, 6),
('pre-departure-guidance', 'Pre-Departure Guidance', 'plane',
 'Preparing you for life as an international student before you fly.',
 '{"expect": "Practical advice on travel, accommodation, banking, insurance and settling in.", "how_we_help": "We walk you through what to expect so your arrival feels less daunting.", "note": "Sample content — replace with verified information."}'::jsonb, 7)
ON CONFLICT (slug) DO NOTHING;

-- one hidden sample testimonial until real stories are provided
INSERT INTO testimonials (student_name, testimonial, destination, university, is_sample, is_published)
SELECT 'Sample Student',
 'This is placeholder text. Replace it with a genuine student story once approved. PENTA does not publish invented testimonials.',
 'United Kingdom', 'Sample University', true, false
WHERE NOT EXISTS (SELECT 1 FROM testimonials);