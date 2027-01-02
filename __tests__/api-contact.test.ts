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
});

