import { describe, it, expect } from 'vitest';
import { GET } from '@/app/api/resume.json/route';
import { SITE_URL } from '@/lib/site';

describe('GET /api/resume.json (JSON Resume Schema)', () => {
  it('returns valid JSON Resume schema structure with status 200', async () => {
    const response = GET();
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.$schema).toBe('https://jsonresume.org/schema');
    expect(json.basics).toBeDefined();
    expect(json.basics.name).toBe('Tati Baraka Shayo');
    expect(json.basics.email).toBe('tatibaraka@gmail.com');
    expect(json.basics.location.city).toBe('Nairobi');
    expect(json.basics.location.countryCode).toBe('KE');

    expect(json.basics.profiles).toHaveLength(3);
    const networks = json.basics.profiles.map((p: { network: string }) => p.network);
    expect(networks).toContain('LinkedIn');
    expect(networks).toContain('GitHub');
    expect(networks).toContain('WhatsApp');

    expect(json.work).toBeInstanceOf(Array);
    expect(json.work.length).toBeGreaterThan(0);
    expect(json.work[0]).toHaveProperty('name');
    expect(json.work[0]).toHaveProperty('position');
    expect(json.work[0]).toHaveProperty('highlights');

    expect(json.education).toBeInstanceOf(Array);
    expect(json.education.length).toBeGreaterThan(0);
    expect(json.education[0]).toHaveProperty('institution');
    expect(json.education[0]).toHaveProperty('studyType');

    expect(json.certificates).toHaveLength(1);
    expect(json.certificates[0].name).toContain('Cisco');

    expect(json.skills).toBeInstanceOf(Array);
    expect(json.skills.length).toBe(3); // Technical, Writing, Communication

    expect(json.projects).toBeInstanceOf(Array);
    expect(json.projects.length).toBeGreaterThan(0);
    expect(json.projects[0]).toHaveProperty('url');
    expect(json.projects[0].url.startsWith(SITE_URL)).toBe(true);

    expect(json.languages).toHaveLength(2);
    expect(json.languages.map((l: { language: string }) => l.language)).toEqual([
      'English',
      'Swahili',
    ]);

    expect(json.meta).toBeDefined();
    expect(json.meta.canonical).toBe(`${SITE_URL}/api/resume.json`);
    expect(json.meta.version).toBe('1.0.0');
    expect(json.meta.lastModified).toBeTruthy();
  });

  it('uses ISO dates and leaves endDate off current entries only', async () => {
    const json = await GET().json();
    const entries = [...json.work, ...json.education] as { startDate: string; endDate?: string }[];
    for (const entry of entries) {
      expect(entry.startDate).toMatch(/^\d{4}(-\d{2})?$/);
      if (entry.endDate) expect(entry.endDate).toMatch(/^\d{4}(-\d{2})?$/);
    }
    const singleYear = json.education.find(
      (e: { institution: string }) => e.institution === 'Cisco Networking Academy',
    );
    expect(singleYear.startDate).toBe('2023');
    expect(singleYear.endDate).toBe('2023');
  });

  it('includes proper caching headers', () => {
    const response = GET();
    const cacheControl = response.headers.get('Cache-Control');
    expect(cacheControl).toContain('public');
    expect(cacheControl).toContain('max-age');
    expect(cacheControl).toContain('s-maxage');

    const contentType = response.headers.get('Content-Type');
    expect(contentType).toContain('application/json');
  });
});
