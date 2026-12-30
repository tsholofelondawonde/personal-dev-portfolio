import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Headers()),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(() => true),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}));

import { signInAction } from '@/app/admin/login/actions';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

function mockSignIn(userId: string) {
  const signOut = vi.fn().mockResolvedValue({ error: null });
  const signInWithPassword = vi
    .fn()
    .mockResolvedValue({ data: { user: { id: userId } }, error: null });
  vi.mocked(createClient).mockResolvedValue({
    auth: { signInWithPassword, signOut },
  } as unknown as Awaited<ReturnType<typeof createClient>>);
  return { signOut };
}

describe('admin sign-in action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_USER_ID = 'owner-id';
  });

  it('refuses a non-owner account and drops only the session it just created', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { signOut } = mockSignIn('someone-else');

    const result = await signInAction('other@example.com', 'correct-password', '/admin/blog');

    expect(result).toEqual({ error: 'Invalid email or password.' });
    // The default scope is 'global', which would sign them out on every device.
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(redirect).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('signs the owner in and sends them to the page they asked for', async () => {
    const { signOut } = mockSignIn('owner-id');

    await signInAction('owner@example.com', 'correct-password', '/admin/tutorials');

    expect(signOut).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith('/admin/tutorials');
  });
});
