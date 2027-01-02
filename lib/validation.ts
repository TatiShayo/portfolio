/**
 * Robust sanitization and validation utilities for portfolio forms and user inputs.
 * Hardened against XSS, CRLF header injection, memory leaks, and spam bots.
 */

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ValidationResult {
  isValid: boolean;
  isBot: boolean;
  errors: Record<string, string>;
  sanitizedData: ContactFormData;
}

export const LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 4000,
} as const;

// Markup only: "<" directly followed by a tag name, "/", "!" or "?". The looser
// /<[^>]*>/ also deleted ordinary prose such as "is a < b and c > d?".
const TAG_REGEX = /<\/?[a-zA-Z][^<>]*>|<[!?][^<>]*>/g;
const UNCLOSED_TAG_REGEX = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^<>]*)?$/;

// Control character regex (excluding standard newlines \n (0x0A) and carriage return \r (0x0D))
const CTRL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

// All newline characters (\r, \n, \u2028, \u2029)
const NEWLINE_REGEX = /[\r\n\u2028\u2029]/g;

/** Removes tags, including ones that only appear after an inner tag is removed. */
function stripTags(input: string): string {
  let out = input;
  // Bounded, so deliberately nested input cannot turn this quadratic.
  for (let pass = 0; pass < 3; pass++) {
    const next = out.replace(TAG_REGEX, '');
    if (next === out) {
      return out.replace(UNCLOSED_TAG_REGEX, '');
    }
    out = next;
  }
  return out.replace(/</g, '');
}

/**
 * Strips HTML tags and control characters from text.
 * If allowNewlines is false (e.g. for name, subject, email), all newlines are stripped to prevent CRLF injection.
 */
export function sanitizeText(
  input: unknown,
  maxLength: number = 4000,
  allowNewlines: boolean = true,
): string {
  if (typeof input !== 'string') return '';

  // Cap before scanning: the request body is untrusted and can be megabytes.
  let sanitized = stripTags(input.slice(0, maxLength * 4)).replace(CTRL_CHAR_REGEX, '');

  if (!allowNewlines) {
    sanitized = sanitized.replace(NEWLINE_REGEX, ' ');
  }

  return sanitized.trim().slice(0, maxLength);
}

/**
 * Escapes HTML entities to prevent XSS when inserting untrusted text into HTML contexts.
 */
export function escapeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * RFC 5322 compliant email validator.
 * Enforces length limits (254 chars max, 64 local part, 253 domain part)
 * and disallows CRLF injection, consecutive dots, whitespace, and invalid characters.
 */
export function isValidEmail(email: string): boolean {
  if (typeof email !== 'string') return false;

  // Prohibit any whitespace, control characters, or newlines in email address
  if (/[\s\r\n\u0000-\u001F\u007F-\u009F]/.test(email)) {
    return false;
  }

  if (email.length === 0 || email.length > LIMITS.email) {
    return false;
  }

  // Split into local part and domain part
  const atIndex = email.indexOf('@');
  if (atIndex <= 0 || atIndex !== email.lastIndexOf('@')) {
    return false; // must contain exactly one '@' and not at the beginning
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);

  if (localPart.length === 0 || localPart.length > 64) return false;
  if (domainPart.length === 0 || domainPart.length > 253) return false;

  // No leading or trailing dot in local or domain
  if (localPart.startsWith('.') || localPart.endsWith('.')) return false;
  if (domainPart.startsWith('.') || domainPart.endsWith('.')) return false;

  // No consecutive dots
  if (localPart.includes('..') || domainPart.includes('..')) return false;

  // Local part regex check
  const localRegex = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
  if (!localRegex.test(localPart)) return false;

  // Domain labels check (must have at least one dot and valid characters in each label)
  const labels = domainPart.split('.');
  if (labels.length < 2) return false;

  const labelRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/;
  for (const label of labels) {
    if (label.length === 0 || label.length > 63) return false;
    if (!labelRegex.test(label)) return false;
  }

  // TLD must be at least 2 alpha characters
  const tld = labels[labels.length - 1];
  if (!/^[a-zA-Z]{2,}$/.test(tld)) return false;

  return true;
}

/**
 * Validates and sanitizes contact form submissions.
 */
export function validateContactPayload(payload: unknown): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload || typeof payload !== 'object') {
    return {
      isValid: false,
      isBot: false,
      errors: { form: 'Invalid request format.' },
      sanitizedData: { name: '', email: '', subject: '', message: '' },
    };
  }

  const body = payload as Record<string, unknown>;

  // Honeypot check: If the hidden 'website' field is populated, identify as bot
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  const isBot = honeypot.length > 0;

  const name = sanitizeText(body.name, LIMITS.name, false);
  const email = sanitizeText(body.email, LIMITS.email, false).toLowerCase();
  const rawSubject = sanitizeText(body.subject, LIMITS.subject, false);
  const subject = rawSubject || '(no subject)';
  const message = sanitizeText(body.message, LIMITS.message, true);

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  const isValid = Object.keys(errors).length === 0 && !isBot;

  return {
    isValid,
    isBot,
    errors,
    sanitizedData: {
      name,
      email,
      subject,
      message,
      website: honeypot,
    },
  };
}

/**
 * Sliding-window memory-safe rate limiter.
 */
export class SlidingWindowRateLimiter {
  private windowMs: number;
  private maxRequests: number;
  private hits: Map<string, number[]>;
  private maxKeys: number;

  constructor(windowMs = 60_000, maxRequests = 3, maxKeys = 2000) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.hits = new Map();
    this.maxKeys = maxKeys;
  }

  public check(key: string): { allowed: boolean; remaining: number; resetMs: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;

    const timestamps = (this.hits.get(key) || []).filter((t) => t > cutoff);
    const allowed = timestamps.length < this.maxRequests;

    if (allowed) {
      timestamps.push(now);
      this.hits.set(key, timestamps);
    }

    // Opportunistic pruning + FIFO eviction to cap memory under spoofed-IP floods
    if (this.hits.size > this.maxKeys) {
      this.prune(cutoff);
      while (this.hits.size > this.maxKeys) {
        const oldestKey = this.hits.keys().next().value;
        if (oldestKey === undefined) break;
        this.hits.delete(oldestKey);
      }
    }

    const oldestTimestamp = timestamps[0] || now;
    const resetMs = Math.max(0, oldestTimestamp + this.windowMs - now);

    return {
      allowed,
      remaining: Math.max(0, this.maxRequests - timestamps.length),
      resetMs,
    };
  }

  public prune(cutoff = Date.now() - this.windowMs): void {
    for (const [key, timestamps] of this.hits.entries()) {
      const active = timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, active);
      }
    }
  }

  public reset(): void {
    this.hits.clear();
  }

  public size(): number {
    return this.hits.size;
  }
}
