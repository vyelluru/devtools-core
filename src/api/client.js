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
    this._attachResponseInterceptor();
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

  // Retries on 5xx or timeout with exponential back-off (KAN-5).
  // Timeout applies per attempt — worst case with retries=2 and timeout=5s is 15s total.
  _attachResponseInterceptor() {
    this._client.interceptors.response.use(
      (res) => res,
      async (err) => {
        const config = err.config;
        if (!config) return Promise.reject(err);
        config._retryCount = config._retryCount || 0;
        const isRetryable = err.response?.status >= 500 || err.code === 'ECONNABORTED';
        if (isRetryable && config._retryCount < this._retries) {
          config._retryCount += 1;
          const delay = Math.pow(2, config._retryCount) * 200;
          await new Promise((res) => setTimeout(res, delay));
          return this._client(config);
        }
        return Promise.reject(err);
      }
    );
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
