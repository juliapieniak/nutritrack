// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(),
}));

import { createServerClient } from '@supabase/ssr';
import { proxy, config } from '@/proxy';

const mockCreateServerClient = vi.mocked(createServerClient);

function makeRequest(pathname: string): NextRequest {
  return new NextRequest(new URL(`http://localhost${pathname}`));
}

function mockSession(session: object | null) {
  mockCreateServerClient.mockReturnValue({
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session } }),
    },
    cookies: {},
  } as unknown as ReturnType<typeof createServerClient>);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('proxy middleware', () => {
  describe('unauthenticated user', () => {
    it('redirects to /auth on protected route /', async () => {
      mockSession(null);
      const req = makeRequest('/');
      const res = await proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/auth');
    });

    it('redirects to /auth on /planner', async () => {
      mockSession(null);
      const res = await proxy(makeRequest('/planner'));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/auth');
    });

    it('redirects to /auth on nested /settings/profile', async () => {
      mockSession(null);
      const res = await proxy(makeRequest('/settings/profile'));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/auth');
    });

    it('redirects to /auth on /assistant', async () => {
      mockSession(null);
      const res = await proxy(makeRequest('/assistant'));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/auth');
    });

    it('allows access to /auth when not logged in', async () => {
      mockSession(null);
      const res = await proxy(makeRequest('/auth'));
      expect(res.status).toBe(200);
    });
  });

  describe('authenticated user', () => {
    const FAKE_SESSION = { user: { id: 'user-123' }, access_token: 'token' };

    it('allows access to protected route /', async () => {
      mockSession(FAKE_SESSION);
      const res = await proxy(makeRequest('/'));
      expect(res.status).toBe(200);
    });

    it('allows access to /planner', async () => {
      mockSession(FAKE_SESSION);
      const res = await proxy(makeRequest('/planner'));
      expect(res.status).toBe(200);
    });

    it('runs on /assistant (matcher)', () => {
      expect(config.matcher).toContain('/assistant/:path*');
    });

    it('redirects /auth to / when already logged in', async () => {
      mockSession(FAKE_SESSION);
      const res = await proxy(makeRequest('/auth'));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/');
      expect(res.headers.get('location')).not.toContain('/auth');
    });
  });
});
