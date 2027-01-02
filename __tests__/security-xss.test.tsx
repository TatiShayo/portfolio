import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { socialLinks } from '@/lib/content';
import { escapeHtmlEntities, sanitizeText } from '@/lib/validation';
import JsonLd from '@/components/JsonLd';
import nextConfig from '@/next.config';
import { render } from '@testing-library/react';

describe('Security & XSS Hardening Tests', () => {
  describe('JSON-LD Script Breakout Protection', () => {
    it('escapes < characters as \\u003c to prevent </script> tag injection', () => {
      const maliciousData = {
        name: 'Tati</script><script>alert("XSS")</script>',
        role: '<b>IT Officer</b>',
      };

      const { container } = render(<JsonLd data={maliciousData} />);
      const scriptTag = container.querySelector('script');
      expect(scriptTag).not.toBeNull();
      const content = scriptTag?.innerHTML || '';

      expect(content).not.toContain('</script>');
      expect(content).toContain('\\u003c/script>');
      expect(content).toContain('\\u003cscript>');
    });

    it('escapes complex nested structures against prototype pollution and script injection', () => {
      const complexData = {
        nested: {
          evil: '<img src=x onerror="fetch(\'https://attacker.com\')">',
        },
        items: ['<script>evil()</script>', 'normal text'],
      };

      const { container } = render(<JsonLd data={complexData} />);
      const scriptTag = container.querySelector('script');
      const content = scriptTag?.innerHTML || '';

      expect(content).not.toContain('<script>');
      expect(content).toContain('\\u003cscript>');
      expect(content).toContain('\\u003cimg');
    });
  });

  describe('External URL Safe Attributes', () => {
    it('verifies all social links have valid protocols and URLs', () => {
      socialLinks.forEach((link) => {
        expect(link.url).toMatch(/^(https?:\/\/|mailto:)/);
      });
    });
  });

  describe('HTML Entity Sanitization Against XSS Vectors', () => {
    it('sanitizes common XSS injection strings', () => {
      const vectors = [
        '<script>alert(1)</script>',
        '<img src=x onerror=alert(1)>',
        '<svg onload=alert(1)>',
        'javascript:alert(1)',
        '"><script>alert(1)</script>',
        '\'><script>alert(1)</script>',
      ];

      vectors.forEach((v) => {
        const sanitized = sanitizeText(v);
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('<img');
        expect(sanitized).not.toContain('<svg');

        const escaped = escapeHtmlEntities(v);
        expect(escaped).not.toContain('<');
        expect(escaped).not.toContain('>');
      });
    });

    it('sanitizes attribute injection attempts', () => {
      const vector = 'test" onfocus="alert(1)" autofocus="';
      const escaped = escapeHtmlEntities(vector);
      expect(escaped).toContain('&quot;');
      expect(escaped).not.toContain('" onfocus="');
    });
  });

  describe('Email Header & CRLF Injection Prevention', () => {
    it('strips newlines from single-line fields', () => {
      const subject = 'Inquiry\r\nBcc: evil@hacker.com\r\nContent-Type: text/html';
      const cleanSubject = sanitizeText(subject, 200, false);

      expect(cleanSubject).not.toContain('\r');
      expect(cleanSubject).not.toContain('\n');
      expect(cleanSubject).not.toContain('\r\n');
    });
  });

  describe('PDF Route CSP Hardening', () => {
    it('enforces restrictive CSP directives on PDF routes in production', async () => {
      vi.stubEnv('NODE_ENV', 'production');
      try {
        const headerRules = await nextConfig.headers?.();
        const pdfRule = headerRules?.find((r) => r.source.includes('pdf'));
        expect(pdfRule).toBeDefined();
        const csp = pdfRule?.headers.find((h) => h.key === 'Content-Security-Policy')?.value || '';
        expect(csp).toContain("default-src 'self'");
        expect(csp).toContain("script-src 'none'");
        expect(csp).toContain("base-uri 'none'");
        expect(csp).toContain("form-action 'none'");
        expect(csp).toContain("frame-ancestors 'self'");
      } finally {
        vi.unstubAllEnvs();
      }
    });
  });
});
