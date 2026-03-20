'use strict';

const jwt = require('jsonwebtoken');
const { TokenManager } = require('../../src/auth/tokenManager');

jest.mock('../../src/auth/refresh', () => ({ refreshToken: jest.fn() }));
const { refreshToken } = require('../../src/auth/refresh');

function makeToken(expiresInSeconds) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  return jwt.sign({ sub: 'test-user', exp }, 'test-secret');
}

describe('TokenManager', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns token when not expiring soon', async () => {
    const token = makeToken(3600);
    const manager = new TokenManager({ accessToken: token, refreshToken: 'rt-abc' });
    expect(await manager.getAccessToken()).toBe(token);
    expect(refreshToken).not.toHaveBeenCalled();
  });

  it('refreshes when token is within the 60s buffer', async () => {
    const expiring = makeToken(30);
    const newAccess = makeToken(3600);
    refreshToken.mockResolvedValue({ accessToken: newAccess, refreshToken: 'rt-new' });
    const manager = new TokenManager({ accessToken: expiring, refreshToken: 'rt-old' });
    expect(await manager.getAccessToken()).toBe(newAccess);
    expect(refreshToken).toHaveBeenCalledTimes(1);
  });

  it('only calls refresh once under concurrent requests (KAN-6 regression test)', async () => {
    const expiring = makeToken(10);
    const newAccess = makeToken(3600);
    refreshToken.mockResolvedValue({ accessToken: newAccess, refreshToken: 'rt-new' });
    const manager = new TokenManager({ accessToken: expiring, refreshToken: 'rt-old' });

    const results = await Promise.all([
      manager.getAccessToken(),
      manager.getAccessToken(),
      manager.getAccessToken(),
      manager.getAccessToken(),
      manager.getAccessToken(),
    ]);

    // Must be 1 — not 5. Pre-fix this would have been 5 concurrent refreshes.
    expect(refreshToken).toHaveBeenCalledTimes(1);
    results.forEach((r) => expect(r).toBe(newAccess));
  });

  it('throws if no access token is set', async () => {
    await expect(new TokenManager({}).getAccessToken()).rejects.toThrow('no access token set');
  });
});
