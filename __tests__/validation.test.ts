import { describe, it, expect, beforeEach } from 'vitest';
import {
  sanitizeText,
  escapeHtmlEntities,
  isValidEmail,
  validateContactPayload,
  SlidingWindowRateLimiter,
  LIMITS,
} from '@/lib/validation';

describe('Validation & Sanitization Module', () => {
  describe('sanitizeText', () => {
    it('strips basic HTML tags from string', () => {
      const input = 'Hello <script>alert("xss")</script><b>World</b>';
      const output = sanitizeText(input);
      expect(output).toBe('Hello alert("xss")World');
    });

    it('strips self-closing and nested tags', () => {
      const input = 'Line 1 <img src="x" onerror="alert(1)" /> <div>Line 2</div>';
      const output = sanitizeText(input);
      expect(output).toBe('Line 1  Line 2');
    });

    it('keeps comparisons and other non-markup angle brackets', () => {
      expect(sanitizeText('is a < b and c > d true?')).toBe('is a < b and c > d true?');
      expect(sanitizeText('ping <3 -> done')).toBe('ping <3 -> done');
    });

    it('does not reassemble a tag from nested fragments', () => {
      expect(sanitizeText('<<b>script>alert(1)')).toBe('alert(1)');
      expect(sanitizeText('<'.repeat(50) + 'a>'.repeat(50))).not.toContain('<');
    });

    it('strips unclosed HTML tag prefixes without breaking prose comparisons', () => {
      expect(sanitizeText('Hello <img src=x onerror=alert(1)')).toBe('Hello');
      expect(sanitizeText('<script src=evil')).toBe('');
      expect(sanitizeText('is a < b and c > d true?')).toBe('is a < b and c > d true?');
    });

    it('strips control characters', () => {
      const input = 'Test\u0000\u0007\u001FString';
      const output = sanitizeText(input);
      expect(output).toBe('TestString');
    });

    it('preserves regular newlines when allowNewlines is true', () => {
      const input = 'Line 1\nLine 2\r\nLine 3';
      const output = sanitizeText(input, 1000, true);
      expect(output).toContain('\n');
    });

    it('strips newlines when allowNewlines is false (preventing CRLF header injection)', () => {
      const input = 'Subject Line\r\nBcc: victim@domain.com\nAnother Header';
      const output = sanitizeText(input, 1000, false);
      expect(output).not.toContain('\r');
      expect(output).not.toContain('\n');
      expect(output).toBe('Subject Line  Bcc: victim@domain.com Another Header');
    });

    it('truncates at maxLength', () => {
      const input = '12345678901234567890';
      const output = sanitizeText(input, 10);
      expect(output).toBe('1234567890');
      expect(output.length).toBe(10);
    });

    it('returns empty string for non-string or null input', () => {
      expect(sanitizeText(null)).toBe('');
      expect(sanitizeText(undefined)).toBe('');
      expect(sanitizeText(12345)).toBe('');
      expect(sanitizeText({})).toBe('');
    });
  });

  describe('escapeHtmlEntities', () => {
    it('escapes &, <, >, ", \', and /', () => {
      const input = '<div class="box" id=\'item\'>A & B / C</div>';
      const output = escapeHtmlEntities(input);
      expect(output).toBe(
        '&lt;div class=&quot;box&quot; id=&#x27;item&#x27;&gt;A &amp; B &#x2F; C&lt;&#x2F;div&gt;'
      );
    });

    it('handles empty or blank strings', () => {
      expect(escapeHtmlEntities('')).toBe('');
      expect(escapeHtmlEntities(null as unknown as string)).toBe('');
    });

    it('leaves plain text unaffected', () => {
      const plain = 'Hello world 12345! Clean text.';
      expect(escapeHtmlEntities(plain)).toBe(plain);
    });
  });

  describe('isValidEmail (RFC 5322 compliance & security)', () => {
    it('accepts standard valid emails', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('tati.baraka@jkuat.ac.ke')).toBe(true);
      expect(isValidEmail('user+tag@domain.co.uk')).toBe(true);
      expect(isValidEmail('support_desk123@sub.domain.org')).toBe(true);
      expect(isValidEmail('firstname.lastname@company.com')).toBe(true);
    });

    it('rejects emails missing @ or domain', () => {
      expect(isValidEmail('plainaddress')).toBe(false);
      expect(isValidEmail('@missing-local.com')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('user@.com')).toBe(false);
    });

    it('rejects emails with multiple @ symbols', () => {
      expect(isValidEmail('user@@example.com')).toBe(false);
      expect(isValidEmail('user@domain@extra.com')).toBe(false);
    });

    it('rejects emails with consecutive dots in local or domain', () => {
      expect(isValidEmail('user..name@example.com')).toBe(false);
      expect(isValidEmail('user@example..com')).toBe(false);
    });

    it('rejects emails with leading or trailing dots', () => {
      expect(isValidEmail('.user@example.com')).toBe(false);
      expect(isValidEmail('user.@example.com')).toBe(false);
      expect(isValidEmail('user@.example.com')).toBe(false);
      expect(isValidEmail('user@example.com.')).toBe(false);
    });

    it('rejects emails containing whitespace or newlines (CRLF injection prevention)', () => {
      expect(isValidEmail('user name@example.com')).toBe(false);
      expect(isValidEmail('user@example .com')).toBe(false);
      expect(isValidEmail('user@example.com\r\nBcc: evil@domain.com')).toBe(false);
      expect(isValidEmail('user@example.com\n')).toBe(false);
    });

    it('rejects emails exceeding RFC length limits', () => {
      const longLocal = 'a'.repeat(65) + '@example.com';
      expect(isValidEmail(longLocal)).toBe(false);

      const longEmail = 'a'.repeat(245) + '@example.com';
      expect(isValidEmail(longEmail)).toBe(false);
    });

    it('rejects single-character or numeric TLDs', () => {
      expect(isValidEmail('user@example.c')).toBe(false);
      expect(isValidEmail('user@example.123')).toBe(false);
    });
  });

  describe('validateContactPayload', () => {
    it('validates a complete and legitimate contact form submission', () => {
      const payload = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        subject: 'Project Collaboration',
        message: 'Hi Tati, we would love to discuss a networking analysis contract.',
        website: '',
      };

      const result = validateContactPayload(payload);
      expect(result.isValid).toBe(true);
      expect(result.isBot).toBe(false);
      expect(Object.keys(result.errors)).toHaveLength(0);
      expect(result.sanitizedData.name).toBe('Jane Doe');
      expect(result.sanitizedData.email).toBe('jane@example.com');
      expect(result.sanitizedData.subject).toBe('Project Collaboration');
    });

    it('detects and flags honeypot spam bot submissions', () => {
      const payload = {
        name: 'Spam Bot',
        email: 'bot@spam.com',
        subject: 'Buy crypto now',
        message: 'Click this link to get free coins!',
        website: 'https://spam-site.com', // honeypot filled
      };

      const result = validateContactPayload(payload);
      expect(result.isBot).toBe(true);
      expect(result.isValid).toBe(false);
    });

    it('rejects payloads with missing required fields', () => {
      const payload = {
        name: '',
        email: '',
        message: '',
      };

      const result = validateContactPayload(payload);
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBeDefined();
      expect(result.errors.email).toBeDefined();
      expect(result.errors.message).toBeDefined();
    });

    it('rejects short messages (< 10 chars)', () => {
      const payload = {
        name: 'John',
        email: 'john@example.com',
        subject: 'Hi',
        message: 'Too short',
      };

      const result = validateContactPayload(payload);
      expect(result.isValid).toBe(false);
      expect(result.errors.message).toBe('Message must be at least 10 characters.');
    });

    it('provides fallback subject if subject is omitted', () => {
      const payload = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: '',
        message: 'This is a valid message of appropriate length.',
      };

      const result = validateContactPayload(payload);
      expect(result.isValid).toBe(true);
      expect(result.sanitizedData.subject).toBe('(no subject)');
    });

    it('handles non-object payload safely', () => {
      expect(validateContactPayload(null).isValid).toBe(false);
      expect(validateContactPayload('string').isValid).toBe(false);
      expect(validateContactPayload(12345).isValid).toBe(false);
    });
  });

  describe('SlidingWindowRateLimiter', () => {
    let limiter: SlidingWindowRateLimiter;

    beforeEach(() => {
      limiter = new SlidingWindowRateLimiter(1000, 3, 100);
    });

    it('allows requests up to the max limit', () => {
      const ip = '192.168.1.1';
      expect(limiter.check(ip).allowed).toBe(true);
      expect(limiter.check(ip).allowed).toBe(true);
      expect(limiter.check(ip).allowed).toBe(true);
    });

    it('blocks requests once max limit is exceeded within the window', () => {
      const ip = '192.168.1.1';
      limiter.check(ip);
      limiter.check(ip);
      limiter.check(ip);

      const check4 = limiter.check(ip);
      expect(check4.allowed).toBe(false);
      expect(check4.remaining).toBe(0);
      expect(check4.resetMs).toBeGreaterThan(0);
    });

    it('tracks different IP addresses independently', () => {
      const ip1 = '10.0.0.1';
      const ip2 = '10.0.0.2';

      limiter.check(ip1);
      limiter.check(ip1);
      limiter.check(ip1);
      expect(limiter.check(ip1).allowed).toBe(false);

      const checkIp2 = limiter.check(ip2);
      expect(checkIp2.allowed).toBe(true);
      expect(checkIp2.remaining).toBe(2);
    });

    it('prunes expired timestamps correctly', () => {
      const ip = '10.0.0.1';
      limiter.check(ip);
      expect(limiter.size()).toBe(1);

      // Pruning with cutoff in the future should clear the record
      limiter.prune(Date.now() + 5000);
      expect(limiter.size()).toBe(0);
    });

    it('resets state completely on reset()', () => {
      limiter.check('ip1');
      limiter.check('ip2');
      expect(limiter.size()).toBe(2);

      limiter.reset();
      expect(limiter.size()).toBe(0);
    });

    it('evicts oldest active keys when maxKeys is exceeded during a flood', () => {
      const smallLimiter = new SlidingWindowRateLimiter(60_000, 3, 5);
      for (let i = 0; i < 20; i++) {
        smallLimiter.check(`198.51.100.${i}`);
      }
      expect(smallLimiter.size()).toBeLessThanOrEqual(5);
    });
  });
});
