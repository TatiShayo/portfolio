import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { POST } from '@/app/api/contact/route';

// Mock Resend SDK
vi.mock('resend', () => {
  class MockResend {
    emails = {
      send: vi.fn().mockImplementation(async (params: { to: string }) => {
        if (params.to === 'fail@delivery.com') {
          return { error: { message: 'Simulated delivery failure' } };
        }
        return { data: { id: 'msg_123456' }, error: null };
      }),
    };
  }
  return { Resend: MockResend };
});

describe('POST /api/contact Route Handler', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.RESEND_API_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('returns 400 for invalid JSON body', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: 'invalid-json',
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.error).toContain('Invalid JSON');
  });

  it('returns 400 when required fields are missing', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: '', email: '', message: '' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.error).toBeTruthy();
    expect(json.errors).toBeDefined();
  });

  it('returns 400 for invalid email format', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'invalid-email-address',
        message: 'This is a message longer than ten characters.',
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.errors.email).toContain('valid email');
  });

  it('silently returns 200 OK when honeypot field is filled (bot trap)', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Spam Bot',
        email: 'bot@spam.com',
        message: 'Click this link to win money!',
        website: 'http://spamurl.com', // honeypot triggered
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.message).toBe('Received.');
  });

  it('returns 200 with dev log notice when RESEND_API_KEY is not set', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Valid User',
        email: 'valid@example.com',
        subject: 'Networking inquiry',
        message: 'Hello, I would like to inquire about network audit services.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '127.0.0.1',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.message).toContain('Message received');
  });

  it('fails loudly in production when RESEND_API_KEY is not set', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Valid User',
        email: 'valid@example.com',
        message: 'This must not be reported as delivered.',
      }),
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.9' },
    });

    const response = await POST(request);
    expect(response.status).toBe(503);

    const json = await response.json();
    expect(json.error).toContain('email me directly');
    vi.unstubAllEnvs();
  });

  it('extracts IP from x-real-ip if x-forwarded-for is absent', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Real IP User',
        email: 'realip@example.com',
        message: 'Testing x-real-ip header extraction.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-real-ip': '192.168.1.50',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });

  it('handles comma-separated multi-hop x-forwarded-for header', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Multi Hop User',
        email: 'multihop@example.com',
        message: 'Testing multi-hop proxy IP extraction.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });

  it('falls back to "unknown" IP when no IP headers are present', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'No IP User',
        email: 'noip@example.com',
        message: 'Testing missing IP header fallback.',
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });

  it('returns 429 Too Many Requests when rate limit is exceeded', async () => {
    const makeReq = () =>
      new Request('http://localhost:3000/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Spammer',
          email: 'spam@example.com',
          message: 'Spam message sent rapidly in a loop.',
        }),
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '198.51.100.99',
        },
      });

    // 3 allowed requests
    const res1 = await POST(makeReq());
    expect(res1.status).toBe(200);

    const res2 = await POST(makeReq());
    expect(res2.status).toBe(200);

    const res3 = await POST(makeReq());
    expect(res3.status).toBe(200);

    // 4th request should be rejected with 429
    const res4 = await POST(makeReq());
    expect(res4.status).toBe(429);
    expect(res4.headers.get('Retry-After')).toBeDefined();

    const json = await res4.json();
    expect(json.error).toContain('Too many messages');
    expect(json.retryAfterMs).toBeGreaterThanOrEqual(0);
  });

  it('returns 502 Bad Gateway when Resend email delivery fails', async () => {
    process.env.RESEND_API_KEY = 're_test_key_12345';
    process.env.CONTACT_TO_EMAIL = 'fail@delivery.com'; // triggers simulated failure

    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Delivery Fail User',
        email: 'user@example.com',
        message: 'This delivery will be rejected by Resend.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.20.30.40',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(502);

    const json = await response.json();
    expect(json.error).toContain('Delivery failed');
  });

  it('sends email successfully when RESEND_API_KEY is set', async () => {
    process.env.RESEND_API_KEY = 're_test_key_12345';
    process.env.CONTACT_TO_EMAIL = 'tatibaraka@gmail.com';

    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        subject: 'IT Support Position',
        message: 'We have an open IT support engineer position.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.10.10.5',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.message).toContain('Message delivered');
  });

  it('returns 415 Unsupported Media Type when Content-Type is not application/json', async () => {
    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Plain Text',
        email: 'plain@example.com',
        message: 'Attempting cross-site text/plain POST.',
      }),
      headers: {
        'Content-Type': 'text/plain',
        'x-real-ip': '203.0.113.10',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(415);
  });

  it('returns 413 Payload Too Large when request body exceeds 16 KB', async () => {
    const oversized = JSON.stringify({
      name: 'Oversized User',
      email: 'big@example.com',
      message: 'A'.repeat(20_000),
    });

    const request = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      body: oversized,
      headers: {
        'Content-Type': 'application/json',
        'x-real-ip': '203.0.113.11',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(413);
  });

  it('prefers x-vercel-forwarded-for and x-real-ip over spoofed x-forwarded-for for rate limiting', async () => {
    const makeReq = (spoofedXff: string) =>
      new Request('http://localhost:3000/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Spoofer',
          email: 'spoof@example.com',
          message: 'Trying to bypass rate limit by rotating X-Forwarded-For.',
        }),
        headers: {
          'Content-Type': 'application/json',
          'x-vercel-forwarded-for': '198.51.100.77',
          'x-forwarded-for': spoofedXff,
        },
      });

    expect((await POST(makeReq('1.1.1.1'))).status).toBe(200);
    expect((await POST(makeReq('2.2.2.2'))).status).toBe(200);
    expect((await POST(makeReq('3.3.3.3'))).status).toBe(200);
    // 4th request with different spoofed XFF must still be blocked under x-vercel-forwarded-for
    expect((await POST(makeReq('4.4.4.4'))).status).toBe(429);
  });

  it('sanitizes and caps IP header before logging/emailing', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const injectedIp = `198.51.100.88\r\nInjected: header\n${'x'.repeat(100)}`;

    const fakeRequest = {
      headers: {
        get: (name: string) => {
          const lower = name.toLowerCase();
          if (lower === 'content-type') return 'application/json';
          if (lower === 'x-real-ip') return injectedIp;
          return null;
        },
      },
      text: async () =>
        JSON.stringify({
          name: 'Header Test',
          email: 'header@example.com',
          message: 'Testing IP header sanitization and length cap.',
        }),
    } as unknown as Request;

    const response = await POST(fakeRequest);
    expect(response.status).toBe(200);

    const loggedCall = logSpy.mock.calls.find((c) => c[0] === '[contact submission]');
    expect(loggedCall).toBeDefined();
    const loggedIp = (loggedCall?.[1] as { ip: string }).ip;
    expect(loggedIp).not.toContain('\r');
    expect(loggedIp).not.toContain('\n');
    expect(loggedIp.length).toBeLessThanOrEqual(64);
  });
});

