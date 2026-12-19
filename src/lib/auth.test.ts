import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextAuthConfig } from 'next-auth';
import NextAuth from 'next-auth';
import { prisma } from './prisma';
import './auth';

vi.mock('next-auth', () => ({ default: vi.fn(() => ({})) }));
vi.mock('next-auth/providers/google', () => ({ default: vi.fn() }));
vi.mock('@auth/prisma-adapter', () => ({ PrismaAdapter: vi.fn() }));
vi.mock('./prisma', () => ({ prisma: { user: { findUnique: vi.fn() } } }));

const config = vi.mocked(NextAuth).mock.calls[0][0] as NextAuthConfig;
const jwt = (params: object) => config.callbacks!.jwt!(params as never);
const findUnique = vi.mocked(prisma.user.findUnique);

describe('jwt callback', () => {
  beforeEach(() => {
    findUnique.mockReset();
  });

  it('reads the current role from the database, not from the old token', async () => {
    findUnique.mockResolvedValue({ role: 'USER' } as never);

    const token = await jwt({ token: { id: 'u1', role: 'ADMIN' } });

    expect(findUnique).toHaveBeenCalledWith({ where: { id: 'u1' }, select: { role: true } });
    expect(token).toMatchObject({ id: 'u1', role: 'USER' });
  });

  it('takes the id from the user on sign-in', async () => {
    findUnique.mockResolvedValue({ role: 'ADMIN' } as never);

    const token = await jwt({ token: {}, user: { id: 'u2' } });

    expect(token).toMatchObject({ id: 'u2', role: 'ADMIN' });
  });

  it('drops the role of a deleted user', async () => {
    findUnique.mockResolvedValue(null);

    const token = await jwt({ token: { id: 'gone', role: 'ADMIN' } });

    expect(token?.role).toBeUndefined();
  });

  it('does not query without an id', async () => {
    const token = await jwt({ token: { role: 'ADMIN' } });

    expect(findUnique).not.toHaveBeenCalled();
    expect(token?.role).toBeUndefined();
  });
});
