import { NextResponse } from 'next/server';
import { bio, skills, experience, education, projects } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

/** "May 2023" → "2023-05", "2021" → "2021"; anything else (Present) → undefined. */
function toIsoDate(value: string): string | undefined {
  const match = value.trim().match(/^(?:([A-Za-z]{3})[a-z]*\s+)?(\d{4})$/);
  if (!match) return undefined;
  const [, month, year] = match;
  if (!month) return year;
  const index = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
    .indexOf(month.toLowerCase());
  return index < 0 ? year : `${year}-${String(index + 1).padStart(2, '0')}`;
}

/** JSON Resume wants ISO dates, and no `endDate` for anything still current. */
function periodDates(period: string) {
  const [start, end] = period.split(/[–-]/);
  return {
    startDate: toIsoDate(start),
    // A single value such as "2023" started and ended then; it is not ongoing.
    endDate: toIsoDate(end ?? start),
  };
}

// Built once: everything here comes from static content.
export const dynamic = 'force-static';

/**
 * Serves Tati's CV as a JSON Resume document
 * (https://jsonresume.org/schema).
 *
 * Useful for:
 *   - resume-as-data tooling (themed renderers, etc.)
 *   - LLM ingestion
 *   - keeping a structured single source of truth
 *
 * Long cache because the underlying data is build-time static.
 */
export function GET() {
  const techSkills = skills.filter((s) => s.category === 'technical').map((s) => s.name);
  const writeSkills = skills.filter((s) => s.category === 'writing').map((s) => s.name);
  const softSkills = skills.filter((s) => s.category === 'soft').map((s) => s.name);

  const resume = {
    $schema: 'https://jsonresume.org/schema',
    basics: {
      name: bio.name,
      label: bio.tagline,
      email: bio.email,
      phone: bio.phoneE164,
      url: SITE_URL,
      summary: bio.summary,
      location: {
        city: 'Nairobi',
        region: 'Nairobi County',
        countryCode: 'KE',
      },
      profiles: [
        { network: 'LinkedIn', username: 'tatibaraka', url: 'https://linkedin.com/in/tatibaraka' },
        { network: 'GitHub', username: 'tatibaraka', url: 'https://github.com/tatibaraka' },
        { network: 'WhatsApp', username: 'tatibaraka', url: 'https://wa.me/254110018700' },
      ],
    },
    work: experience.map((e) => ({
      name: e.company,
      position: e.role,
      location: e.location,
      ...periodDates(e.period),
      highlights: e.highlights,
    })),
    education: education.map((e) => ({
      institution: e.institution,
      studyType: e.course,
      ...periodDates(e.period),
      note: e.details,
    })),
    certificates: [
      {
        name: 'Cisco Networking (I, II, III)',
        date: '2023',
        issuer: 'Cisco Networking Academy',
        url: 'https://www.netacad.com/',
      },
    ],
    skills: [
      { name: 'Technical & Systems', keywords: techSkills },
      { name: 'Writing & Research', keywords: writeSkills },
      { name: 'Communication', keywords: softSkills },
    ],
    projects: projects.map((p) => ({
      name: p.title,
      description: p.tagline,
      keywords: p.tags,
      url: `${SITE_URL}/projects/${p.slug}`,
      roles: [p.role],
      highlights: p.outcomes.map((o) => `${o.metric}: ${o.detail}`),
    })),
    languages: [
      { language: 'English', fluency: 'Native or bilingual' },
      { language: 'Swahili', fluency: 'Native or bilingual' },
    ],
    meta: {
      canonical: `${SITE_URL}/api/resume.json`,
      version: '1.0.0',
      lastModified: projects.map((p) => p.dateModified).sort().at(-1),
    },
  };

  return NextResponse.json(resume, {
    headers: {
      'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
