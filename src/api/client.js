'use strict';

const axios = require('axios');

const DEFAULT_TIMEOUT = 5000;
const DEFAULT_RETRIES = 2;

class ApiClient {
  constructor(options = {}) {
    this._baseUrl = options.baseUrl || process.env.DEVTOOLS_API_BASE_URL;
    this._tokenManager = options.tokenManager || null;
    this._retries = options.retries ?? DEFAULT_RETRIES;

    this._client = axios.create({
      baseURL: this._baseUrl,
      timeout: options.timeout || DEFAULT_TIMEOUT,
    });

    this._attachRequestInterceptor();
  }

  _attachRequestInterceptor() {
    this._client.interceptors.request.use(async (config) => {
      if (this._tokenManager) {
        const token = await this._tokenManager.getAccessToken();
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      return config;
    });
  }

  async get(path, params = {}) {
    const res = await this._client.get(path, { params });
    return res.data;
  }

  async post(path, body = {}) {
    const res = await this._client.post(path, body);
    return res.data;
  }

  async put(path, body = {}) {
    const res = await this._client.put(path, body);
    return res.data;
  }

  async delete(path) {
    const res = await this._client.delete(path);
    return res.data;
  }
}

module.exports = { ApiClient };
