import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  validateContactPayload,
  SlidingWindowRateLimiter,
  escapeHtmlEntities,
} from '@/lib/validation';
import { bio } from '@/lib/content';

// In-memory sliding-window rate limiter: max 3 messages per 60 seconds per IP.
// Note: in-memory state resets on serverless cold starts / across concurrent isolates.
const rateLimiter = new SlidingWindowRateLimiter(60_000, 3, 2000);

const MAX_BODY_BYTES = 16_384;
const MAX_IP_LENGTH = 64;

function extractClientIp(request: Request): string {
  const vercelForwarded = request.headers.get('x-vercel-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const forwarded = request.headers.get('x-forwarded-for');

  const raw =
    vercelForwarded?.split(',')[0]?.trim() ||
    realIp?.trim() ||
    forwarded?.split(',')[0]?.trim() ||
    'unknown';

  const sanitized = raw
    .replace(/[\r\n\u2028\u2029\u0000-\u001F\u007F-\u009F]/g, '')
    .trim()
    .slice(0, MAX_IP_LENGTH);

  return sanitized || 'unknown';
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json.' },
      { status: 415 },
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request body too large.' }, { status: 413 });
    }
  }

  const ip = extractClientIp(request);

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request body too large.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  // Honeypot — bot triggered hidden field; return 200 OK silently to prevent bot adaptation
  if (
    body &&
    typeof body === 'object' &&
    typeof (body as Record<string, unknown>).website === 'string' &&
    ((body as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ message: 'Received.' }, { status: 200 });
  }

  const rateCheck = rateLimiter.check(ip);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: 'Too many messages. Please try again shortly.',
        retryAfterMs: rateCheck.resetMs,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil(rateCheck.resetMs / 1000)),
        },
      },
    );
  }

  const validation = validateContactPayload(body);

  if (validation.isBot) {
    return NextResponse.json({ message: 'Received.' }, { status: 200 });
  }

  if (!validation.isValid) {
    const firstError = Object.values(validation.errors)[0] || 'Invalid input data.';
    return NextResponse.json(
      {
        error: firstError,
        errors: validation.errors,
      },
      { status: 400 },
    );
  }

  const { name, email, subject, message } = validation.sanitizedData;

  const apiKey = process.env.RESEND_API_KEY;
  const toAddress = process.env.CONTACT_TO_EMAIL || bio.email;
  const fromAddress = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  if (!apiKey) {
    // In production this must fail loudly. Answering 200 told visitors their
    // message had been delivered while nothing was sent.
    if (process.env.NODE_ENV === 'production') {
      console.error('[contact] RESEND_API_KEY missing — message NOT delivered.');
      return NextResponse.json(
        { error: `The form can’t send right now. Please email me directly at ${bio.email}.` },
        { status: 503 },
      );
    }

    // Safe dev/test mode without API key configured
    console.warn(
      '[contact] RESEND_API_KEY missing — message logged only. Set env var to deliver.'
    );
    console.log('[contact submission]', { name, email, subject, message, ip });
    return NextResponse.json(
      { message: 'Message received. Email delivery not yet configured in this environment.' },
      { status: 200 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const textContent = `New message via portfolio contact form

From: ${name} <${email}>
IP: ${ip}

${message}`;

    const htmlContent = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1c1917;">
        <h2 style="color: #047857; border-bottom: 2px solid #047857; padding-bottom: 8px;">
          New Portfolio Message
        </h2>
        <p><strong>From:</strong> ${escapeHtmlEntities(name)} &lt;${escapeHtmlEntities(email)}&gt;</p>
        <p><strong>Subject:</strong> ${escapeHtmlEntities(subject)}</p>
        <p><strong>IP:</strong> ${escapeHtmlEntities(ip)}</p>
        <div style="margin-top: 16px; padding: 16px; background-color: #f5f5f4; border-left: 4px solid #047857;">
          <pre style="white-space: pre-wrap; font-family: inherit;">${escapeHtmlEntities(message)}</pre>
        </div>
      </div>
    `;

    const { error } = await resend.emails.send({
      from: fromAddress,
      to: toAddress,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: textContent,
      html: htmlContent,
    });

    if (error) {
      console.error('[contact] Resend delivery error:', error.message || error);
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
    console.error('[contact] Unexpected exception during sending:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: 'Something went wrong while delivering the message. Please try again.' },
      { status: 500 }
    );
  }
}
