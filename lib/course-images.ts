export interface CourseImageLike {
  slug?: string;
  name?: string;
  field?: string;
  content?: Record<string, unknown>;
}

const SLUG_IMAGES: Record<string, string> = {
  'computer-science':
    'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'business-administration':
    'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'accounting-finance':
    'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'marketing-digital-strategy':
    'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'international-business':
    'https://images.pexels.com/photos/373912/pexels-photo-373912.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'supply-chain-logistics':
    'https://images.pexels.com/photos/906494/pexels-photo-906494.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'entrepreneurship-innovation':
    'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200',
  engineering:
    'https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'mechanical-engineering':
    'https://images.pexels.com/photos/3862632/pexels-photo-3862632.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'electrical-engineering':
    'https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'civil-engineering':
    'https://images.pexels.com/photos/159306/construction-site-build-construction-work-159306.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'software-engineering':
    'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'aerospace-engineering':
    'https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'chemical-engineering':
    'https://images.pexels.com/photos/2280571/pexels-photo-2280571.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'mechatronics-robotics':
    'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'biomedical-engineering':
    'https://images.pexels.com/photos/3825586/pexels-photo-3825586.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'medicine-health-sciences':
    'https://images.pexels.com/photos/356040/pexels-photo-356040.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'medicine-mbbs-md':
    'https://images.pexels.com/photos/40568/medical-appointment-doctor-healthcare-40568.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'nursing-midwifery':
    'https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'public-health':
    'https://images.pexels.com/photos/3938022/pexels-photo-3938022.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'pharmacy-pharmaceutical-sciences':
    'https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'physiotherapy-rehabilitation':
    'https://images.pexels.com/photos/4506109/pexels-photo-4506109.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'dentistry-oral-health':
    'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'artificial-intelligence':
    'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'information-technology':
    'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'social-sciences':
    'https://images.pexels.com/photos/1438072/pexels-photo-1438072.jpeg?auto=compress&cs=tinysrgb&w=1200',
  psychology:
    'https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'international-relations':
    'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'economics-public-policy':
    'https://images.pexels.com/photos/210607/pexels-photo-210607.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'sociology-social-work':
    'https://images.pexels.com/photos/1438072/pexels-photo-1438072.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'law-legal-studies':
    'https://images.pexels.com/photos/5668473/pexels-photo-5668473.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'media-communication':
    'https://images.pexels.com/photos/2510428/pexels-photo-2510428.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'other-fields':
    'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&w=1200',
};

const KEYWORD_IMAGES: { pattern: RegExp; url: string }[] = [
  {
    pattern: /\b(aerospace|aeronautical|aviation|flight|spacecraft)\b/i,
    url: SLUG_IMAGES['aerospace-engineering'],
  },
  {
    pattern: /\b(mechatronics|robotics|automation)\b/i,
    url: SLUG_IMAGES['mechatronics-robotics'],
  },
  {
    pattern: /\b(biomedical|biomechanics|prosthetics)\b/i,
    url: SLUG_IMAGES['biomedical-engineering'],
  },
  {
    pattern: /\b(chemical|process engineering|polymer|petrochemical)\b/i,
    url: SLUG_IMAGES['chemical-engineering'],
  },
  {
    pattern: /\b(civil|structural|geotechnical|construction|infrastructure)\b/i,
    url: SLUG_IMAGES['civil-engineering'],
  },
  {
    pattern: /\b(electrical|electronics|power systems|telecommunication|semiconductor)\b/i,
    url: SLUG_IMAGES['electrical-engineering'],
  },
  {
    pattern: /\b(mechanical|automotive|thermodynamics|manufacturing)\b/i,
    url: SLUG_IMAGES['mechanical-engineering'],
  },
  {
    pattern: /\b(software engineering)\b/i,
    url: SLUG_IMAGES['software-engineering'],
  },
  {
    pattern: /\b(ai|artificial intelligence|machine learning|data science|analytics)\b/i,
    url: SLUG_IMAGES['artificial-intelligence'],
  },
  {
    pattern: /\b(computer|software|coding|cyber|computing)\b/i,
    url: SLUG_IMAGES['computer-science'],
  },
  {
    pattern: /\b(information technology|\bit\b|cloud|network|systems)\b/i,
    url: SLUG_IMAGES['information-technology'],
  },
  {
    pattern: /\b(supply chain|logistics|procurement|freight)\b/i,
    url: SLUG_IMAGES['supply-chain-logistics'],
  },
  {
    pattern: /\b(marketing|branding|advertising|digital strategy)\b/i,
    url: SLUG_IMAGES['marketing-digital-strategy'],
  },
  {
    pattern: /\b(entrepreneur|startup|venture|innovation)\b/i,
    url: SLUG_IMAGES['entrepreneurship-innovation'],
  },
  {
    pattern: /\b(international business|global trade|commerce)\b/i,
    url: SLUG_IMAGES['international-business'],
  },
  {
    pattern: /\b(finance|accounting|banking|fintech|audit)\b/i,
    url: SLUG_IMAGES['accounting-finance'],
  },
  {
    pattern: /\b(economics|public policy|econometrics)\b/i,
    url: SLUG_IMAGES['economics-public-policy'],
  },
  {
    pattern: /\b(business|mba|management)\b/i,
    url: SLUG_IMAGES['business-administration'],
  },
  {
    pattern: /\b(architect|design|urban|interior)\b/i,
    url: 'https://images.pexels.com/photos/1109541/pexels-photo-1109541.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    pattern: /\b(engineer)\b/i,
    url: SLUG_IMAGES['engineering'],
  },
  {
    pattern: /\b(dentistry|dental|orthodont|oral health)\b/i,
    url: SLUG_IMAGES['dentistry-oral-health'],
  },
  {
    pattern: /\b(physiotherapy|physical therapy|rehabilitation)\b/i,
    url: SLUG_IMAGES['physiotherapy-rehabilitation'],
  },
  {
    pattern: /\b(pharmacy|pharmaceutical|pharmacology)\b/i,
    url: SLUG_IMAGES['pharmacy-pharmaceutical-sciences'],
  },
  {
    pattern: /\b(public health|epidemiology|\bmph\b)\b/i,
    url: SLUG_IMAGES['public-health'],
  },
  {
    pattern: /\b(nursing|midwifery)\b/i,
    url: SLUG_IMAGES['nursing-midwifery'],
  },
  {
    pattern: /\b(medicine|mbbs|medical|clinical|health)\b/i,
    url: SLUG_IMAGES['medicine-mbbs-md'],
  },
  {
    pattern: /\b(law|legal|llb|llm|justice)\b/i,
    url: SLUG_IMAGES['law-legal-studies'],
  },
  {
    pattern: /\b(psychology|psychotherapy|counselling|behavioural)\b/i,
    url: SLUG_IMAGES['psychology'],
  },
  {
    pattern: /\b(international relations|diplomacy|politics|foreign policy)\b/i,
    url: SLUG_IMAGES['international-relations'],
  },
  {
    pattern: /\b(media|journalism|communication|broadcast|public relations)\b/i,
    url: SLUG_IMAGES['media-communication'],
  },
  {
    pattern: /\b(social|sociology|social work|humanities|education)\b/i,
    url: SLUG_IMAGES['sociology-social-work'],
  },
];

export const DEFAULT_COURSE_IMAGE = SLUG_IMAGES['other-fields'];

/**
 * Downsizes Pexels image URLs to an appropriate display width (e.g. 640px for 300px cards)
 * so browsers transfer ~70% fewer bytes without sacrificing retina sharpness.
 */
export function optimizeImageUrl(url: string, width = 640): string {
  if (!url) return url;
  if (url.includes('images.pexels.com')) {
    if (/[?&]w=\d+/.test(url)) {
      return url.replace(/([?&]w=)\d+/, `$1${width}`);
    }
    return `${url}${url.includes('?') ? '&' : '?'}auto=compress&cs=tinysrgb&w=${width}`;
  }
  return url;
}

/**
 * Resolves a course's cover photograph:
 * 1. Admin-configured `content.image_url` (highest priority)
 * 2. Exact slug match
 * 3. Keyword match on name / field
 * 4. Curated university library fallback
 */
export function getCourseImageUrl(course: CourseImageLike, width?: number): string {
  const resolve = (raw: string) => (width ? optimizeImageUrl(raw, width) : raw);

  const custom =
    course.content && typeof course.content.image_url === 'string'
      ? course.content.image_url.trim()
      : '';
  if (custom) return resolve(custom);

  const slug = (course.slug || '').toLowerCase().trim();
  if (slug && SLUG_IMAGES[slug]) return resolve(SLUG_IMAGES[slug]);

  const hay = `${course.name || ''} ${course.field || ''}`.trim();
  for (const entry of KEYWORD_IMAGES) {
    if (entry.pattern.test(hay)) return resolve(entry.url);
  }

  return resolve(DEFAULT_COURSE_IMAGE);
}
