'use strict';

const jwt = require('jsonwebtoken');
const { Mutex } = require('async-mutex');
const { refreshToken } = require('./refresh');

const REFRESH_BUFFER_SECONDS = 60;

class TokenManager {
  constructor(options = {}) {
    this._accessToken = options.accessToken || null;
    this._refreshTokenValue = options.refreshToken || null;
    this._onTokenRefreshed = options.onTokenRefreshed || null;
    this._mutex = new Mutex();
  }

  async getAccessToken() {
    if (!this._accessToken) {
      throw new Error('TokenManager: no access token set. Call setTokens() first.');
    }
    if (this._isExpiringSoon(this._accessToken)) {
      // Acquire mutex to prevent concurrent refresh calls (KAN-6)
      const release = await this._mutex.acquire();
      try {
        // Re-check after acquiring — another caller may have already refreshed
        if (this._isExpiringSoon(this._accessToken)) {
          await this._doRefresh();
        }
      } finally {
        release();
      }
    }
    return this._accessToken;
  }

  setTokens({ accessToken, refreshToken }) {
    this._accessToken = accessToken;
    this._refreshTokenValue = refreshToken;
  }

  _isExpiringSoon(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) return true;
      const nowSeconds = Math.floor(Date.now() / 1000);
      return decoded.exp - nowSeconds < REFRESH_BUFFER_SECONDS;
    } catch {
      return true;
    }
  }

  async _doRefresh() {
    if (!this._refreshTokenValue) {
      throw new Error('TokenManager: no refresh token available. User must re-authenticate.');
    }
    const result = await refreshToken(this._refreshTokenValue);
    this._accessToken = result.accessToken;
    this._refreshTokenValue = result.refreshToken;
    if (this._onTokenRefreshed) {
      this._onTokenRefreshed({ accessToken: result.accessToken, refreshToken: result.refreshToken });
    }
  }
}

module.exports = { TokenManager };
