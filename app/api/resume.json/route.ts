import { NextResponse } from 'next/server';
import { bio, skills, experience, education, projects } from '@/lib/content';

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
      url: 'https://tatibaraka.vercel.app',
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
      startDate: e.period.split(/[–\-]/)[0]?.trim(),
      endDate: e.period.split(/[–\-]/)[1]?.trim() || 'Present',
      highlights: e.highlights,
    })),
    education: education.map((e) => ({
      institution: e.institution,
      studyType: e.course,
      startDate: e.period.split(/[–\-]/)[0]?.trim(),
      endDate: e.period.split(/[–\-]/)[1]?.trim() || 'Present',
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
      url: `https://tatibaraka.vercel.app/projects/${p.slug}`,
      roles: [p.role],
      highlights: p.outcomes.map((o) => `${o.metric}: ${o.detail}`),
    })),
    languages: [
      { language: 'English', fluency: 'Native or bilingual' },
      { language: 'Swahili', fluency: 'Native or bilingual' },
    ],
    meta: {
      canonical: 'https://tatibaraka.vercel.app/api/resume.json',
      version: '1.0.0',
      lastModified: new Date().toISOString(),
    },
  };

  return NextResponse.json(resume, {
    headers: {
      'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
