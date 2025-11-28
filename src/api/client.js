'use strict';

const axios = require('axios');

const DEFAULT_TIMEOUT = 5000;

class ApiClient {
  constructor(options = {}) {
    this._baseUrl = options.baseUrl || process.env.DEVTOOLS_API_BASE_URL;
    this._tokenManager = options.tokenManager || null;

    this._client = axios.create({
      baseURL: this._baseUrl,
      timeout: options.timeout || DEFAULT_TIMEOUT,
    });
  }

  async _authHeader() {
    if (!this._tokenManager) return {};
    const token = await this._tokenManager.getAccessToken();
    return { Authorization: `Bearer ${token}` };
  }

  async get(path, params = {}) {
    const res = await this._client.get(path, { params, headers: await this._authHeader() });
    return res.data;
  }

  async post(path, body = {}) {
    const res = await this._client.post(path, body, { headers: await this._authHeader() });
    return res.data;
  }

  async put(path, body = {}) {
    const res = await this._client.put(path, body, { headers: await this._authHeader() });
    return res.data;
  }

  async delete(path) {
    const res = await this._client.delete(path, { headers: await this._authHeader() });
    return res.data;
  }
}

module.exports = { ApiClient };
