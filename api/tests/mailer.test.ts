import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/env.js', () => ({
  env: {
    googleClientId: 'test-client-id',
    googleClientSecret: 'test-client-secret',
    googleRefreshToken: 'test-refresh-token',
    emailFrom: 'sender@example.com',
  },
}));

import { sendPasswordResetEmail } from '../src/config/mailer.js';

const fetchMock = vi.fn<typeof fetch>();

const email = 'user@example.com';
const resetUrl = 'http://localhost:5173/reset-password?token=test-token';

describe('mailer', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('envía el correo mediante Gmail API', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'test-access-token' }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'message-123' }), { status: 200 })
      );

    await expect(
      sendPasswordResetEmail(email, resetUrl)
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://oauth2.googleapis.com/token',
      expect.objectContaining({ method: 'POST' })
    );

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      expect.objectContaining({ method: 'POST' })
    );

    const request = fetchMock.mock.calls[1][1];

    expect(new Headers(request?.headers).get('authorization')).toBe(
      'Bearer test-access-token'
    );

    const body = JSON.parse(String(request?.body));

    expect(body.raw).toEqual(expect.any(String));
  });

  it('lanza un error cuando Google rechaza el refresh token', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 400 })
    );

    await expect(sendPasswordResetEmail(email, resetUrl)).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('lanza un error cuando Gmail API rechaza el envío', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'test-access-token' }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: 'Forbidden' } }), {
          status: 403,
        })
      );

    await expect(sendPasswordResetEmail(email, resetUrl)).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
