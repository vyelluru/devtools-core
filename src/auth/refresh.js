'use strict';

const axios = require('axios');

const TOKEN_ENDPOINT = process.env.DEVTOOLS_AUTH_ENDPOINT || 'https://auth.company.internal/v1/token';

async function refreshToken(currentRefreshToken) {
  try {
    const response = await axios.post(TOKEN_ENDPOINT, {
      grant_type: 'refresh_token',
      refresh_token: currentRefreshToken,
      client_id: process.env.DEVTOOLS_CLIENT_ID,
    }, { timeout: 5000 });

    const { access_token, refresh_token } = response.data;
    if (!access_token || !refresh_token) {
      throw new Error('refreshToken: malformed response from auth server');
    }
    return { accessToken: access_token, refreshToken: refresh_token };
  } catch (err) {
    if (err.response?.status === 401) {
      throw new Error('refreshToken: refresh token rejected — user must re-authenticate');
    }
    throw new Error(`refreshToken: request failed — ${err.message}`);
  }
}

module.exports = { refreshToken };
