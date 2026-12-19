import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';
import { auth } from '@/lib/auth';
import { createPost } from '@/lib/data/post/post';
import { Role } from '@/prisma/enums';

vi.mock('@/lib/auth', () => ({ auth: vi.fn() }));
vi.mock('@/lib/data/post/post', () => ({ createPost: vi.fn() }));

const body = { post: { title: 'T', content: 'C' }, images: [] };

function request() {
  const req = new Request('http://localhost/api/post/new', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  vi.spyOn(req, 'json');
  return req;
}

function session(role?: Role) {
  return { user: { id: 'u1', role }, expires: '' };
}

describe('POST /api/post/new', () => {
  beforeEach(() => {
    vi.mocked(auth).mockReset();
    vi.mocked(createPost).mockReset().mockResolvedValue(undefined);
  });

  it.each([
    ['no session', null, 401],
    ['a regular user', session(Role.USER), 403],
    ['a user without role', session(), 403],
  ])('rejects %s without reading the body', async (_, value, status) => {
    vi.mocked(auth).mockResolvedValue(value as never);
    const req = request();

    const res = await POST(req);

    expect(res.status).toBe(status);
    expect(req.json).not.toHaveBeenCalled();
    expect(createPost).not.toHaveBeenCalled();
  });

  it('creates the post for an admin', async () => {
    vi.mocked(auth).mockResolvedValue(session(Role.ADMIN) as never);

    const res = await POST(request());

    expect(res.status).toBe(201);
    expect(createPost).toHaveBeenCalledWith('u1', body);
  });
});
