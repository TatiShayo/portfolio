import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Field length caps — abuse-resistant
const LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 4000,
} as const;

// Simple in-memory rate limiter (per-IP, sliding window)
// For higher scale, swap for Upstash Redis or Vercel KV
const RATE_WINDOW_MS = 60_000; // 1 minute
const RATE_MAX = 3;            // 3 messages per minute per IP
const ipHits = new Map<string, number[]>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const hits = (ipHits.get(ip) || []).filter((t) => t > cutoff);
  hits.push(now);
  ipHits.set(ip, hits);

  // Opportunistic cleanup
  if (ipHits.size > 1000) {
    for (const [key, value] of ipHits) {
      const fresh = value.filter((t) => t > cutoff);
      if (fresh.length === 0) ipHits.delete(key);
      else ipHits.set(key, fresh);
    }
  }

  return hits.length <= RATE_MAX;
}

// Strip HTML tags + control chars (keep newlines).
// RegExp built from string to avoid editor-literal escape issues.
const TAG_RX = /<[^>]*>/g;
const CTRL_RX = new RegExp('[\\u0000-\\u0009\\u000B-\\u001F\\u007F]', 'g');

function sanitize(input: unknown, max: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(TAG_RX, '').replace(CTRL_RX, '').trim().slice(0, max);
}

// RFC 5322-lite email check
function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export async function POST(request: Request) {
  // IP detection — Vercel-friendly
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (!rateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many messages. Please try again shortly.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot — bots fill hidden fields, humans don't.
  // Pretend success to confuse the bot.
  if (typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ message: 'Received.' }, { status: 200 });
  }

  const name = sanitize(body.name, LIMITS.name);
  const email = sanitize(body.email, LIMITS.email);
  const subject = sanitize(body.subject, LIMITS.subject) || '(no subject)';
  const message = sanitize(body.message, LIMITS.message);

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: 'Name, email, and message are required.' },
      { status: 400 }
    );
  }

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toAddress = process.env.CONTACT_TO_EMAIL || 'tatibaraka@gmail.com';
  const fromAddress = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  if (!apiKey) {
    console.warn(
      '[contact] RESEND_API_KEY missing — message logged only. Set env var to deliver.'
    );
    console.log('[contact submission]', { name, email, subject, message, ip });
    return NextResponse.json(
      { message: 'Message received. Email delivery not yet configured.' },
      { status: 200 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromAddress,
      to: toAddress,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: `New message via portfolio contact form

From: ${name} <${email}>
IP: ${ip}

${message}`,
    });

    if (error) {
      console.error('[contact] Resend error:', error);
      return NextResponse.json(
        { error: 'Delivery failed. Please email me directly.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { message: "Message delivered. I'll get back to you soon." },
      { status: 200 }
    );
  } catch (err) {
    console.error('[contact] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
