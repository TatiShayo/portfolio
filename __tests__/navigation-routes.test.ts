import { describe, it, expect } from 'vitest';
import { metadata as homeMetadata, viewport as homeViewport } from '@/app/layout';
import { metadata as cvMetadata } from '@/app/cv/page';
import { metadata as nowMetadata } from '@/app/now/page';
import { metadata as usesMetadata } from '@/app/uses/page';
import { metadata as projectsMetadata } from '@/app/projects/page';
import { metadata as notFoundMetadata } from '@/app/not-found';
import {
  generateMetadata as generateProjectMetadata,
  generateStaticParams as generateProjectStaticParams,
} from '@/app/projects/[slug]/page';
import { navLinks, socialLinks, projects } from '@/lib/content';
import nextConfig from '@/next.config';

describe('Navigation, Metadata & Routes', () => {
  describe('Page Metadata & SEO', () => {
    it('has proper title and description for Home layout', () => {
      expect(homeMetadata.title).toBeDefined();
      expect(homeMetadata.description).toContain('Tati Baraka Shayo');
      expect(homeMetadata.openGraph).toBeDefined();
      expect(homeMetadata.twitter).toBeDefined();
      expect(homeMetadata.robots).toBeDefined();
    });

    it('defines responsive viewport and color schemes', () => {
      expect(homeViewport.width).toBe('device-width');
      expect(homeViewport.initialScale).toBe(1);
      expect(homeViewport.colorScheme).toBe('light dark');
    });

    it('has proper metadata for /cv page', () => {
      expect(cvMetadata.title).toContain('CV');
      expect(cvMetadata.description).toBeDefined();
      expect(cvMetadata.alternates?.canonical).toBe('/cv');
    });

    it('has proper metadata for /now page', () => {
      expect(nowMetadata.title).toContain('/now');
      expect(nowMetadata.alternates?.canonical).toBe('/now');
    });

    it('has proper metadata for /uses page', () => {
      expect(usesMetadata.title).toContain('/uses');
      expect(usesMetadata.alternates?.canonical).toBe('/uses');
    });

    it('has proper metadata for /projects page', () => {
      expect(projectsMetadata.title).toContain('Projects');
      expect(projectsMetadata.alternates?.canonical).toBe('/projects');
    });

    it('has noindex robots rule for 404 not-found page', () => {
      expect(notFoundMetadata.robots.index).toBe(false);
      expect(notFoundMetadata.robots.follow).toBe(false);
    });

    it('generateProjectMetadata returns article title for all valid slugs', async () => {
      for (const project of projects) {
        const metadata = await generateProjectMetadata({
          params: Promise.resolve({ slug: project.slug }),
        });
        expect(metadata.title).toBe(project.title);
        expect(metadata.description).toBe(project.tagline);
        expect(metadata.alternates?.canonical).toBe(`/projects/${project.slug}`);
      }
    });

    it('generateProjectMetadata throws notFound for invalid slug', async () => {
      // Unknown slugs must 404 rather than serve a crawlable "Project not
      // found" page (an indexable soft-404). `notFound()` throws.
      await expect(
        generateProjectMetadata({ params: Promise.resolve({ slug: 'invalid-project-slug' }) }),
      ).rejects.toThrow();
    });

    it('generateProjectStaticParams returns static params for all projects', () => {
      const params = generateProjectStaticParams();
      expect(params).toHaveLength(projects.length);
      expect(params.map((p) => p.slug)).toEqual(projects.map((p) => p.slug));
    });
  });

  describe('Navigation Anchor Links', () => {
    it('all nav links have valid non-empty names and anchor hrefs', () => {
      expect(navLinks.length).toBeGreaterThan(0);
      navLinks.forEach((link) => {
        expect(link.name.trim().length).toBeGreaterThan(0);
        expect(link.href).toMatch(/^#[a-z0-9-]+$/);
      });
    });
  });

  describe('Next.js Security Headers Configuration', () => {
    it('defines comprehensive security headers in production', async () => {
      const origEnv = process.env.NODE_ENV;
      // `NODE_ENV` is typed read-only in @types/node — use a cast so the
      // temporary override is legal rather than silently failing typecheck.
      (process.env as { NODE_ENV: string }).NODE_ENV = 'production';

      if (typeof nextConfig.headers === 'function') {
        const headersConfig = await nextConfig.headers();
        expect(headersConfig.length).toBeGreaterThan(0);
        const headers = headersConfig[0].headers;

        const headerKeys = headers.map((h: { key: string }) => h.key);
        expect(headerKeys).toContain('X-Content-Type-Options');
        expect(headerKeys).toContain('X-Frame-Options');
        expect(headerKeys).toContain('Referrer-Policy');
        expect(headerKeys).toContain('Permissions-Policy');
        expect(headerKeys).toContain('Strict-Transport-Security');
        expect(headerKeys).toContain('Content-Security-Policy');
      }

      (process.env as { NODE_ENV: string }).NODE_ENV = origEnv;
    });
  });

  describe('Theme LocalStorage Persistence', () => {
    it('handles localStorage read and write for theme', () => {
      localStorage.setItem('theme', 'dark');
      expect(localStorage.getItem('theme')).toBe('dark');

      localStorage.setItem('theme', 'light');
      expect(localStorage.getItem('theme')).toBe('light');

      localStorage.removeItem('theme');
      expect(localStorage.getItem('theme')).toBeNull();
    });
  });
});
